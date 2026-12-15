"use strict";
/* The Lantern Archive: game state, input, HUD and overlays.
   Scenes live in scenes.js, synthesized sound in audio.js. */

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANEL_W = 596, PANEL_H = 500, PANEL_Y = 146;
const PANEL_X = [28, 656];
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const game = {
  chapter: 0,
  unlocked: 0,
  found: new Set(),
  score: 0,
  chapterScore: 0,
  timeLeft: 0,
  hints: 3,
  hintsUsed: 0,
  mistakes: 0,
  combo: 0,
  bestCombo: 0,
  phase: "play", // play | win | lose
  paused: false,
  message: "",
  messageUntil: 0,
  hintIndex: -1,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  reticle: { panel: 1, x: 298, y: 250, visible: false },
  hoverPanel: -1,
  shakeUntil: 0,
  lastTickSecond: -1,
  winBonus: 0,
  stars: 0,
  buttons: [],
};

function chapter() { return CHAPTERS[game.chapter]; }
function remaining() { return chapter().diffs.length - game.found.size; }
function now() { return performance.now(); }

function say(text, seconds) {
  game.message = text;
  game.messageUntil = now() + (seconds || 3.2) * 1000;
}

function startChapter(index, keepScore) {
  game.chapter = index;
  game.found = new Set();
  game.chapterScore = 0;
  if (!keepScore) game.score = 0;
  game.timeLeft = chapter().seconds;
  game.hints = 3;
  game.hintsUsed = 0;
  game.mistakes = 0;
  game.combo = 0;
  game.phase = "play";
  game.paused = false;
  game.hintIndex = -1;
  game.wrongMarks = [];
  game.particles = [];
  game.reticle = { panel: 1, x: 298, y: 250, visible: false };
  say(chapter().name + " — find " + chapter().diffs.length + " differences. Click either picture!", 4);
}

function quadrantLabel(d) {
  const vertical = d.y < PANEL_H / 3 ? "upper" : d.y > (2 * PANEL_H) / 3 ? "lower" : "middle";
  const horizontal = d.x < PANEL_W / 3 ? "left" : d.x > (2 * PANEL_W) / 3 ? "right" : "center";
  return vertical + " " + horizontal;
}

function burst(panel, x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(a) * (46 + (i % 4) * 17),
      vy: Math.sin(a) * (46 + (i % 4) * 17) - 24,
      born: now(), life: 620 + (i % 3) * 130,
      color: ["#ffd166", "#fff3c4", "#7fe0c3", "#ef7aa0"][i % 4],
    });
  }
}

function markAt(panel, x, y) {
  if (game.phase !== "play" || game.paused) return;
  LanternAudio.unlock();
  const diffs = chapter().diffs;
  let hit = -1, best = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < best) { best = dist; hit = i; }
  });
  if (hit >= 0 && game.found.has(hit)) {
    say("Already ringed — " + remaining() + " still hiding.", 2);
    return;
  }
  if (hit >= 0) {
    game.found.add(hit);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = 100 + (game.combo - 1) * 25;
    game.score += points;
    game.chapterScore += points;
    if (game.hintIndex === hit) game.hintIndex = -1;
    burst(0, diffs[hit].x, diffs[hit].y);
    burst(1, diffs[hit].x, diffs[hit].y);
    LanternAudio.find(game.combo);
    if (remaining() === 0) { winChapter(); return; }
    say("Found! " + diffs[hit].label + ".  +" + points + "  ·  " + remaining() + " remain.", 3.4);
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 25);
    game.wrongMarks.push({ panel, x, y, born: now() });
    game.shakeUntil = now() + 260;
    LanternAudio.wrong();
    say("Not there — minus 5 seconds. Study the pair again.", 2.4);
    if (game.timeLeft <= 0) loseChapter();
  }
}

function useHint() {
  if (game.phase !== "play" || game.paused) return;
  LanternAudio.unlock();
  if (game.hints <= 0) { say("No hints left in this chapter.", 2.2); return; }
  const open = chapter().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  game.hints -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 75);
  game.hintIndex = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = now() + 3200;
  LanternAudio.hint();
  say("Hint (−75): look in the " + quadrantLabel(chapter().diffs[game.hintIndex]) + " of the picture.", 3.4);
}

function winChapter() {
  game.phase = "win";
  game.winBonus = Math.floor(game.timeLeft) * 5;
  game.score += game.winBonus;
  game.chapterScore += game.winBonus;
  game.stars = game.mistakes === 0 && game.hintsUsed === 0 ? 3
    : game.mistakes <= 3 && game.hintsUsed <= 1 ? 2 : 1;
  game.unlocked = Math.max(game.unlocked, Math.min(CHAPTERS.length - 1, game.chapter + 1));
  LanternAudio.win();
  say("Chapter complete — every difference ringed!", 5);
}

function loseChapter() {
  game.phase = "lose";
  LanternAudio.lose();
  say("Time! " + remaining() + " differences stayed hidden.", 5);
}

/* ------------------------------ drawing ------------------------------ */
function rrPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, font, fill, align) {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align || "left";
  ctx.textBaseline = "middle"; ctx.fillText(str, x, y);
}
function chip(x, y, w, label, value, valueColor) {
  rrPath(x, y, w, 42, 10);
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 1.5; ctx.stroke();
  text(label, x + 14, y + 21, "700 13px Verdana, sans-serif", "#9fb4d8");
  text(value, x + w - 14, y + 21, "700 21px Verdana, sans-serif", valueColor || "#ffffff", "right");
}
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#141f3a"); g.addColorStop(1, "#1e2c50");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,243,196,0.5)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 97) % 130;
    ctx.beginPath(); ctx.arc(x, y, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
  }
  void t;
}

function drawHeader() {
  text("THE LANTERN ARCHIVE", 28, 34, "700 33px Georgia, serif", "#ffe9a8");
  text("spot the difference · two pictures, quiet changes", 30, 64, "italic 17px Georgia, serif", "#b9c8e4");
  // Chapter tabs.
  game.buttons = game.buttons.filter((b) => b.kind !== "tab");
  CHAPTERS.forEach((ch, i) => {
    const x = 742 + i * 172, y = 16, w = 164, h = 50;
    const active = i === game.chapter;
    const locked = i > game.unlocked;
    rrPath(x, y, w, h, 12);
    ctx.fillStyle = active ? ch.accent : "rgba(255,255,255,0.08)"; ctx.fill();
    ctx.strokeStyle = active ? "#ffffff" : "rgba(255,255,255,0.22)"; ctx.lineWidth = 2; ctx.stroke();
    const tabName = ["HARBOR DAWN", "NIGHT MARKET", "OBSERVATORY"][i];
    text((locked ? "LOCKED · " : "") + tabName, x + w / 2, y + 19,
      "700 13.5px Verdana, sans-serif", active ? "#22304f" : locked ? "#7186ab" : "#e8eefc", "center");
    text(ch.diffs.length + " differences", x + w / 2, y + 38,
      "12.5px Verdana, sans-serif", active ? "#3d4c6e" : "#93a7c9", "center");
    game.buttons.push({ kind: "tab", index: i, x, y, w, h });
  });
  // HUD chips.
  const lowTime = game.timeLeft <= 30 && game.phase === "play";
  chip(28, 82, 196, "TIME", fmtTime(game.timeLeft), lowTime ? "#ff7b72" : "#ffffff");
  // Time bar inside its chip.
  const frac = Math.max(0, Math.min(1, game.timeLeft / chapter().seconds));
  rrPath(42, 114, 168, 6, 3); ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fill();
  rrPath(42, 114, 168 * frac, 6, 3);
  ctx.fillStyle = lowTime ? "#ff7b72" : "#7fe0c3"; ctx.fill();
  chip(238, 82, 196, "SCORE", String(game.score), "#ffd166");
  chip(448, 82, 196, "FOUND", game.found.size + " / " + chapter().diffs.length, "#7fe0c3");
  chip(658, 82, 168, "COMBO", game.combo > 1 ? "×" + game.combo : "—", "#ef7aa0");
  // Hint / pause / mute buttons.
  const hintLabel = "HINT (H)  " + "●".repeat(game.hints) + "○".repeat(3 - game.hints);
  drawButton(840, 82, 196, 42, hintLabel, "#2a9d8f", "hint");
  drawButton(1050, 82, 92, 42, game.paused ? "RESUME" : "PAUSE", "rgba(255,255,255,0.14)", "pause");
  drawButton(1156, 82, 96, 42, LanternAudio.isMuted() ? "SOUND OFF" : "SOUND ON", "rgba(255,255,255,0.14)", "mute");
}

function drawButton(x, y, w, h, label, fill, kind, payload) {
  rrPath(x, y, w, h, 10);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 1.5; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, "700 15px Verdana, sans-serif", "#ffffff", "center");
  game.buttons.push({ kind, x, y, w, h, payload });
}

function drawMarker(x, y, r, t, i) {
  const pulse = 1 + Math.sin(t / 280 + i) * 0.045;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,24,40,0.55)"; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * pulse - 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.8; ctx.stroke();
  const bx = x + r * 0.72, by = y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#2fbf71"; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
  text("✓", bx, by + 1, "700 16px Verdana, sans-serif", "#ffffff", "center");
}

function drawPanel(panel, t) {
  const x0 = PANEL_X[panel];
  const shake = now() < game.shakeUntil ? Math.sin(t / 18) * 3.5 : 0;
  text(panel === 0 ? "ORIGINAL" : "CHANGED — SPOT WHAT MOVED", x0 + 4, PANEL_Y - 12,
    "700 14px Verdana, sans-serif", panel === 0 ? "#9fb4d8" : "#ffd166");
  ctx.save();
  ctx.translate(x0 + shake, PANEL_Y);
  rrPath(0, 0, PANEL_W, PANEL_H, 16);
  ctx.clip();
  chapter().paint(ctx, panel);
  // Hint ring.
  if (game.hintIndex >= 0 && now() < game.hintUntil && !game.found.has(game.hintIndex)) {
    const d = chapter().diffs[game.hintIndex];
    const r = d.r + 16 + Math.sin(t / 160) * 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.setLineDash([10, 8]); ctx.strokeStyle = "#57e6e6"; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.setLineDash([]);
    rrPath(d.x - 34, d.y - r - 30, 68, 24, 8);
    ctx.fillStyle = "#0e6b6b"; ctx.fill();
    text("HINT", d.x, d.y - r - 17, "700 14px Verdana, sans-serif", "#ffffff", "center");
  }
  // Found markers on both pictures.
  game.found.forEach((i) => {
    const d = chapter().diffs[i];
    drawMarker(d.x, d.y, Math.max(27, d.r * 0.86), t, i);
  });
  // Wrong-click crosses.
  game.wrongMarks = game.wrongMarks.filter((m) => now() - m.born < 900);
  game.wrongMarks.forEach((m) => {
    if (m.panel !== panel) return;
    const age = (now() - m.born) / 900;
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = "#ff5252"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 15, m.y - 15); ctx.lineTo(m.x + 15, m.y + 15);
    ctx.moveTo(m.x + 15, m.y - 15); ctx.lineTo(m.x - 15, m.y + 15);
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
  // Sparkle particles.
  game.particles.forEach((p) => {
    if (p.panel !== panel) return;
    const age = (now() - p.born) / 1000;
    ctx.globalAlpha = Math.max(0, 1 - (now() - p.born) / p.life);
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.globalAlpha = 1;
  });
  // Keyboard reticle, mirrored as a ghost on the other picture.
  if (game.reticle.visible && game.phase === "play") {
    const active = game.reticle.panel === panel;
    const rx = game.reticle.x, ry = game.reticle.y;
    ctx.beginPath(); ctx.arc(rx, ry, 24, 0, Math.PI * 2);
    ctx.strokeStyle = active ? "#ffffff" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = active ? 3.4 : 2.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, 27, 0, Math.PI * 2);
    ctx.strokeStyle = active ? "rgba(20,24,40,0.6)" : "rgba(20,24,40,0.3)";
    ctx.lineWidth = 1.6; ctx.stroke();
    if (active) {
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.lineCap = "round";
      [[0, -34, 0, -18], [0, 18, 0, 34], [-34, 0, -18, 0], [18, 0, 34, 0]].forEach((s) => {
        ctx.beginPath(); ctx.moveTo(rx + s[0], ry + s[1]); ctx.lineTo(rx + s[2], ry + s[3]); ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(rx, ry, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd166"; ctx.fill();
    }
  }
  ctx.restore();
  rrPath(x0 + shake, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.strokeStyle = game.hoverPanel === panel ? "#ffd166" : "rgba(255,255,255,0.35)";
  ctx.lineWidth = game.hoverPanel === panel ? 4 : 2.5; ctx.stroke();
}

function drawFooter() {
  const left = remaining();
  rrPath(28, 650, 300, 42, 13);
  ctx.fillStyle = left === 0 ? "#2fbf71" : "#ffd166"; ctx.fill();
  text(left === 0 ? "ALL FOUND!" : left + (left === 1 ? " DIFFERENCE" : " DIFFERENCES") + " REMAIN",
    178, 672, "700 23px Verdana, sans-serif", "#22304f", "center");
  const msg = now() < game.messageUntil ? game.message
    : "Click a difference on either picture — wrong guesses cost 5 seconds.";
  text(msg, 798, 672, "600 16.5px Verdana, sans-serif", "#f2f5ff", "center");
  // Progress pips along the bottom edge, controls to their right.
  chapter().diffs.forEach((d, i) => {
    const x = 46 + i * 31, y = 713 - 9;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
    if (game.found.has(i)) {
      ctx.fillStyle = "#2fbf71"; ctx.fill();
      text("✓", x, y + 1, "700 13px Verdana, sans-serif", "#ffffff", "center");
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2.2; ctx.stroke();
      text(String(i + 1), x, y + 1, "700 11px Verdana, sans-serif", "#b9c8e4", "center");
    }
    void d;
  });
  text("Click · Arrows/WASD + Enter · Q switch side · H hint · P pause · R restart · 1–3 chapter",
    1252, 704, "13.5px Verdana, sans-serif", "#93a7c9", "right");
}

function drawOverlay() {
  if (game.paused && game.phase === "play") {
    ctx.fillStyle = "rgba(10,15,30,0.72)"; ctx.fillRect(0, 0, W, H);
    text("PAUSED", W / 2, 320, "700 54px Georgia, serif", "#ffe9a8", "center");
    text("The lanterns wait. Press P or RESUME to keep hunting.", W / 2, 368,
      "19px Verdana, sans-serif", "#dbe5f7", "center");
    return;
  }
  if (game.phase === "play") return;
  const win = game.phase === "win";
  const cardW = 520, cardH = 330, x = (W - cardW) / 2, y = 196;
  ctx.fillStyle = "rgba(10,15,30,0.45)"; ctx.fillRect(0, 0, W, H);
  rrPath(x, y, cardW, cardH, 22);
  ctx.fillStyle = "#1d2b4d"; ctx.fill();
  ctx.strokeStyle = win ? "#ffd166" : "#ff7b72"; ctx.lineWidth = 3.5; ctx.stroke();
  text(win ? "CHAPTER COMPLETE!" : "TIME'S UP", W / 2, y + 52,
    "700 40px Georgia, serif", win ? "#ffe9a8" : "#ffb3ab", "center");
  if (win) {
    text("★".repeat(game.stars) + "☆".repeat(3 - game.stars), W / 2, y + 104,
      "46px Verdana, sans-serif", "#ffd166", "center");
    text(chapter().name + " · all " + chapter().diffs.length + " differences ringed",
      W / 2, y + 148, "19px Verdana, sans-serif", "#dbe5f7", "center");
    text("Time bonus +" + game.winBonus + "   ·   Mistakes " + game.mistakes +
      "   ·   Best combo ×" + Math.max(1, game.bestCombo),
      W / 2, y + 182, "17px Verdana, sans-serif", "#9fb4d8", "center");
    text("SCORE  " + game.score, W / 2, y + 220, "700 30px Verdana, sans-serif", "#ffffff", "center");
    if (game.chapter < CHAPTERS.length - 1) {
      drawButton(x + 52, y + 252, 196, 52, "NEXT CHAPTER →", "#2fbf71", "next");
      drawButton(x + 272, y + 252, 196, 52, "REPLAY (R)", "rgba(255,255,255,0.16)", "replay");
    } else {
      text("You cleared the whole archive. Keen eyes, keeper!", W / 2, y + 252,
        "italic 18px Georgia, serif", "#ffe9a8", "center");
      drawButton(x + 162, y + 272, 196, 48, "PLAY AGAIN (R)", "#2fbf71", "again");
    }
  } else {
    text(remaining() + " of " + chapter().diffs.length + " differences stayed hidden in " + chapter().name + ".",
      W / 2, y + 112, "19px Verdana, sans-serif", "#dbe5f7", "center");
    text("Found " + game.found.size + "   ·   Mistakes " + game.mistakes + "   ·   Score " + game.score,
      W / 2, y + 152, "17px Verdana, sans-serif", "#9fb4d8", "center");
    text("Hints ring one hiding place in cyan — spend them late.", W / 2, y + 196,
      "italic 17px Georgia, serif", "#b9c8e4", "center");
    drawButton(x + 162, y + 238, 196, 54, "TRY AGAIN (R)", "#2fbf71", "replay");
  }
}

function draw(t) {
  game.buttons = [];
  drawBackground(t);
  drawHeader();
  drawPanel(0, t);
  drawPanel(1, t);
  drawFooter();
  drawOverlay();
}

/* ------------------------------ input ------------------------------ */
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  game.hoverPanel = -1;
  PANEL_X.forEach((x0, panel) => {
    if (p.x >= x0 && p.x <= x0 + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      game.hoverPanel = panel;
    }
  });
  const overButton = game.buttons.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  canvas.style.cursor = overButton ? "pointer" : "crosshair";
});
canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  const btn = [...game.buttons].reverse()
    .find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { pressButton(btn); return; }
  PANEL_X.forEach((x0, panel) => {
    if (p.x >= x0 && p.x <= x0 + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      game.reticle = { panel, x: p.x - x0, y: p.y - PANEL_Y, visible: true };
      markAt(panel, p.x - x0, p.y - PANEL_Y);
    }
  });
});

function pressButton(btn) {
  LanternAudio.unlock();
  if (btn.kind === "tab") {
    if (btn.index > game.unlocked) {
      say("Locked — finish " + CHAPTERS[btn.index - 1].name + " first.", 2.6);
      return;
    }
    if (btn.index !== game.chapter) { LanternAudio.chapter(); startChapter(btn.index, true); }
  } else if (btn.kind === "hint") useHint();
  else if (btn.kind === "pause") { if (game.phase === "play") game.paused = !game.paused; }
  else if (btn.kind === "mute") LanternAudio.toggleMute();
  else if (btn.kind === "next") { LanternAudio.chapter(); startChapter(game.chapter + 1, true); }
  else if (btn.kind === "replay") startChapter(game.chapter, true);
  else if (btn.kind === "again") startChapter(0, false);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 52 : 19;
  const r = game.reticle;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (key === "arrowleft" || key === "a") { r.x = Math.max(8, r.x - step); r.visible = true; }
  else if (key === "arrowright" || key === "d") { r.x = Math.min(PANEL_W - 8, r.x + step); r.visible = true; }
  else if (key === "arrowup" || key === "w") { r.y = Math.max(8, r.y - step); r.visible = true; }
  else if (key === "arrowdown" || key === "s") { r.y = Math.min(PANEL_H - 8, r.y + step); r.visible = true; }
  else if (key === "q" || key === "tab") { event.preventDefault(); r.panel = 1 - r.panel; r.visible = true; }
  else if (key === "enter" || key === " ") {
    if (game.phase === "win" && game.chapter < CHAPTERS.length - 1) startChapter(game.chapter + 1, true);
    else if (game.phase !== "play") startChapter(game.chapter, true);
    else { r.visible = true; markAt(r.panel, r.x, r.y); }
  }
  else if (key === "h") useHint();
  else if (key === "p") { if (game.phase === "play") game.paused = !game.paused; }
  else if (key === "m") LanternAudio.toggleMute();
  else if (key === "r") startChapter(game.chapter, game.phase !== "win" || game.chapter > 0);
  else if (key === "n" && game.phase === "win" && game.chapter < CHAPTERS.length - 1) {
    startChapter(game.chapter + 1, true);
  } else if (["1", "2", "3"].includes(key)) {
    const idx = Number(key) - 1;
    if (idx <= game.unlocked && idx !== game.chapter) { LanternAudio.chapter(); startChapter(idx, true); }
    else if (idx > game.unlocked) say("Locked — finish the chapter before it first.", 2.6);
  }
});

/* --------------------------- shot staging --------------------------- */
/* ?shot=1..4 freezes a real mid-game state for the entry screenshots. */
function stageShot(n) {
  game.unlocked = 2;
  if (n === 1) {
    startChapter(1, false);
    game.found = new Set([1, 2, 3, 8]);
    game.score = 1450; game.combo = 3; game.bestCombo = 3;
    game.timeLeft = 107; game.hints = 2; game.hintsUsed = 1;
    game.reticle = { panel: 1, x: 470, y: 196, visible: true };
    say("Found! The awning stripes changed color.  +150  ·  5 remain.", 999);
  } else if (n === 2) {
    startChapter(0, false);
    game.found = new Set([0, 4]);
    game.score = 620; game.combo = 2; game.bestCombo = 2;
    game.timeLeft = 142; game.hints = 2; game.hintsUsed = 1;
    game.hintIndex = 5; game.hintUntil = now() + 999999;
    game.reticle = { panel: 0, x: 178, y: 448, visible: true };
    say("Hint (−75): look in the lower left of the picture.", 999);
  } else if (n === 3) {
    startChapter(2, false);
    game.found = new Set([0, 2, 3, 5, 7, 9, 10]);
    game.score = 2380; game.combo = 5; game.bestCombo = 5;
    game.timeLeft = 38; game.hints = 1; game.hintsUsed = 2; game.mistakes = 1;
    game.reticle = { panel: 1, x: 330, y: 138, visible: true };
    say("Five still hiding and the clock is loud — trust your eyes!", 999);
  } else if (n === 4) {
    startChapter(1, false);
    game.found = new Set(chapter().diffs.map((d, i) => i));
    game.score = 1960; game.combo = 9; game.bestCombo = 6;
    game.timeLeft = 84; game.hints = 2; game.hintsUsed = 1; game.mistakes = 1;
    game.phase = "win"; game.winBonus = 420; game.stars = 2;
    say("Chapter complete — every difference ringed!", 999);
  }
}

startChapter(0, false);
if (shotMode) stageShot(Number(shotMode));

let lastFrame = now();
function frame(t) {
  const dt = Math.min(0.05, (t - lastFrame) / 1000);
  lastFrame = t;
  if (!shotMode && game.phase === "play" && !game.paused) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      LanternAudio.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; loseChapter(); }
  }
  game.particles = game.particles.filter((p) => now() - p.born < p.life);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
