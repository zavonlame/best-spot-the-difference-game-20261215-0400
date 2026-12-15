"use strict";
/* Scene painters for The Lantern Archive.
   Each chapter paints the same 596x500 picture twice: variant 0 is the
   original, variant 1 quietly changes the listed differences in place.
   Everything is drawn with canvas paths; there are no image files. */

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function seg(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = "round"; c.stroke();
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 42 * s, 17 * s, fill); ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill); ell(c, x + 2 * s, y - 12 * s, 27 * s, 16 * s, fill);
}
function starShape(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = "round"; c.stroke();
}
function catSit(c, x, y, s, fur) {
  ell(c, x, y, 17 * s, 20 * s, fur);
  circ(c, x, y - 24 * s, 13 * s, fur);
  tri(c, x - 12 * s, y - 32 * s, x - 4 * s, y - 34 * s, x - 10 * s, y - 44 * s, fur);
  tri(c, x + 12 * s, y - 32 * s, x + 4 * s, y - 34 * s, x + 10 * s, y - 44 * s, fur);
  c.beginPath(); c.arc(x + 18 * s, y + 8 * s, 13 * s, -0.4, 1.9);
  c.strokeStyle = fur; c.lineWidth = 6 * s; c.stroke();
  circ(c, x - 4.5 * s, y - 25 * s, 1.8 * s, "#fff7e0");
  circ(c, x + 4.5 * s, y - 25 * s, 1.8 * s, "#fff7e0");
}
function lanternGlow(c, x, y, r, core) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, "rgba(255,214,120,0.85)");
  g.addColorStop(0.45, "rgba(255,180,84,0.28)");
  g.addColorStop(1, "rgba(255,180,84,0)");
  circ(c, x, y, r, g);
  circ(c, x, y, r * 0.22, core || "#ffe9a8");
}
function windowPane(c, x, y, w, h, lit) {
  c.fillStyle = "#5b4030"; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  c.fillStyle = lit ? "#ffd166" : "#33506b"; c.fillRect(x, y, w, h);
  seg(c, x + w / 2, y, x + w / 2, y + h, "#5b4030", 3);
  seg(c, x, y + h / 2, x + w, y + h / 2, "#5b4030", 3);
  if (lit) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x + 3, y + 3, w * 0.32, h * 0.4); }
}

/* ---------------- Chapter 1: Harbor Dawn (7 differences) ---------------- */
function paintHarbor(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#8ec9e8"); sky.addColorStop(0.55, "#cfe8ef"); sky.addColorStop(1, "#ffe3b3");
  c.fillStyle = sky; c.fillRect(0, 0, 596, 500);
  // Sun, with rays only in the original.
  if (v === 0) {
    c.strokeStyle = "#ffb84d"; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.35;
      c.beginPath();
      c.moveTo(502 + Math.cos(a) * 44, 76 + Math.sin(a) * 44);
      c.lineTo(502 + Math.cos(a) * 58, 76 + Math.sin(a) * 58);
      c.stroke();
    }
  }
  circ(c, 502, 76, 36, "#ffd166"); circ(c, 502, 76, 29, "#ffe29a");
  cloud(c, 250, 62, 0.9, "rgba(255,255,255,0.92)");
  cloud(c, 400, 118, 0.65, "rgba(255,255,255,0.8)");
  cloud(c, 70, 150, 0.55, "rgba(255,255,255,0.75)");
  bird(c, 205, 105, 0.8, "#33506b"); bird(c, 238, 88, 0.6, "#33506b");
  if (v === 0) bird(c, 158, 68, 1.0, "#26435e");
  bird(c, 345, 150, 0.55, "#4a6b87");
  // Far headlands.
  tri(c, 120, 300, 300, 205, 470, 300, "#7fa8a0");
  tri(c, 330, 300, 480, 225, 596, 300, "#67958c");
  ell(c, 300, 292, 210, 26, "#8fb8a6");
  // Sea.
  const sea = c.createLinearGradient(0, 295, 0, 445);
  sea.addColorStop(0, "#3d8fa8"); sea.addColorStop(1, "#1f6180");
  c.fillStyle = sea; c.fillRect(0, 295, 596, 150);
  const rnd = mulberry(41);
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2.4; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = 12 + rnd() * 560, y = 308 + rnd() * 122, w = 12 + rnd() * 26;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke();
  }
  ell(c, 502, 330, 34, 7, "rgba(255,209,102,0.55)");
  ell(c, 498, 356, 24, 5, "rgba(255,209,102,0.4)");
  ell(c, 505, 380, 15, 4, "rgba(255,209,102,0.35)");
  // Lighthouse on its rock.
  ell(c, 102, 368, 86, 30, "#6b7c8c"); ell(c, 80, 352, 52, 22, "#7e93a5");
  c.fillStyle = "#f4efe4";
  c.beginPath(); c.moveTo(72, 360); c.lineTo(82, 150); c.lineTo(124, 150); c.lineTo(134, 360); c.closePath(); c.fill();
  c.fillStyle = "#d9534f";
  c.beginPath(); c.moveTo(79, 205); c.lineTo(127, 205); c.lineTo(129, 242); c.lineTo(77, 242); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(74, 292); c.lineTo(132, 292); c.lineTo(133, 328); c.lineTo(73, 328); c.closePath(); c.fill();
  windowPane(c, 94, 256, 18, 24, true);
  c.fillStyle = "#33506b"; c.fillRect(78, 128, 50, 24);
  circ(c, 103, 140, 10, "#ffe9a8"); lanternGlow(c, 103, 140, 34);
  tri(c, 70, 130, 136, 130, 103, 98, "#26435e");
  seg(c, 103, 98, 103, 78, "#26435e", 3.5);
  tri(c, 103, 78, 103, 94, 132, 86, v === 0 ? "#e63946" : "#2a9d8f");
  // Harbor houses.
  const houses = [
    { x: 196, y: 252, w: 78, h: 92, wall: "#f2d8a7", roof: "#b5523c" },
    { x: 282, y: 232, w: 84, h: 112, wall: "#f6ead2", roof: "#8c4a63" },
    { x: 374, y: 258, w: 70, h: 86, wall: "#d9e6c8", roof: "#527a5e" },
  ];
  houses.forEach((hs, hi) => {
    c.fillStyle = hs.wall; c.fillRect(hs.x, hs.y, hs.w, hs.h);
    tri(c, hs.x - 8, hs.y + 4, hs.x + hs.w + 8, hs.y + 4, hs.x + hs.w / 2, hs.y - 42, hs.roof);
    c.fillStyle = "#7a5a44"; c.fillRect(hs.x + hs.w - 20, hs.y - 34, 12, 26);
    ell(c, hs.x + hs.w - 12, hs.y - 46, 9, 7, "rgba(255,255,255,0.75)");
    ell(c, hs.x + hs.w - 4, hs.y - 60, 12, 9, "rgba(255,255,255,0.55)");
    windowPane(c, hs.x + 12, hs.y + 18, 20, 26, true);
    const litRight = !(hi === 1 && v === 1);
    windowPane(c, hs.x + hs.w - 32, hs.y + 18, 20, 26, litRight);
    c.fillStyle = "#6b4a35"; rr(c, hs.x + hs.w / 2 - 11, hs.y + hs.h - 42, 22, 42, 9); c.fill();
    circ(c, hs.x + hs.w / 2 + 6, hs.y + hs.h - 21, 2.6, "#ffd166");
    for (let f = 0; f < 4; f++) circ(c, hs.x + 10 + f * 18, hs.y + hs.h - 6, 4, ["#e63946", "#ffd166", "#ef7aa0", "#ffffff"][f]);
  });
  // Bunting between the houses.
  c.beginPath(); c.moveTo(200, 238); c.quadraticCurveTo(320, 272, 442, 242);
  c.strokeStyle = "#5b4030"; c.lineWidth = 2.4; c.stroke();
  const bunt = ["#e63946", "#ffd166", "#2a9d8f", "#ef7aa0", "#4a90d9"];
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.11;
    const x = 200 + (442 - 200) * t, y = 238 + 34 * Math.sin(t * Math.PI) + (242 - 238) * t;
    tri(c, x - 8, y, x + 8, y, x, y + 17, bunt[i % bunt.length]);
  }
  // Fishing boat with a striped sail.
  seg(c, 432, 300, 432, 408, "#6b4a35", 5);
  tri(c, 438, 306, 438, 398, 506, 398, "#fdf6e3");
  if (v === 0) {
    c.save();
    c.beginPath(); c.moveTo(438, 306); c.lineTo(438, 398); c.lineTo(506, 398); c.closePath(); c.clip();
    c.fillStyle = "#e63946"; c.fillRect(438, 350, 76, 17);
    c.restore();
  }
  tri(c, 426, 318, 426, 398, 378, 398, "#f2d8a7");
  tri(c, 432, 300, 432, 316, 456, 308, "#ffd166");
  c.fillStyle = "#8c4a3c";
  c.beginPath(); c.moveTo(366, 404); c.lineTo(522, 404); c.lineTo(496, 438); c.lineTo(392, 438); c.closePath(); c.fill();
  c.fillStyle = "#6e382d"; c.fillRect(366, 404, 156, 9);
  circ(c, 414, 421, 7, "#ffd166"); circ(c, 444, 421, 7, "#ffd166"); circ(c, 474, 421, 7, "#ffd166");
  ell(c, 444, 446, 72, 7, "rgba(255,255,255,0.35)");
  // Small rowboat, left.
  c.fillStyle = "#527a5e";
  c.beginPath(); c.moveTo(168, 392); c.lineTo(252, 392); c.lineTo(234, 414); c.lineTo(186, 414); c.closePath(); c.fill();
  seg(c, 196, 390, 176, 366, "#6b4a35", 4); seg(c, 226, 390, 248, 368, "#6b4a35", 4);
  circ(c, 210, 384, 9, "#f2c49b"); ell(c, 210, 396, 12, 8, "#b5523c");
  // Dock foreground.
  c.fillStyle = "#8a6844"; c.fillRect(0, 442, 596, 58);
  c.fillStyle = "#75552f";
  for (let x = 0; x < 596; x += 74) c.fillRect(x, 442, 4, 58);
  c.fillRect(0, 442, 596, 6);
  // Crates, rope coil, bucket.
  c.fillStyle = "#c99a5b"; c.fillRect(28, 452, 52, 40); c.fillRect(44, 424, 44, 32);
  c.strokeStyle = "#8a6844"; c.lineWidth = 3;
  c.strokeRect(28, 452, 52, 40); c.strokeRect(44, 424, 44, 32);
  seg(c, 28, 452, 80, 492, "#8a6844", 3); seg(c, 80, 452, 28, 492, "#8a6844", 3);
  c.beginPath(); c.arc(286, 472, 20, 0, Math.PI * 2); c.strokeStyle = "#d9b77c"; c.lineWidth = 6; c.stroke();
  c.beginPath(); c.arc(286, 472, 10, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#4a90d9";
  c.beginPath(); c.moveTo(330, 460); c.lineTo(360, 460); c.lineTo(354, 490); c.lineTo(336, 490); c.closePath(); c.fill();
  // The dock cat, gone in the changed picture.
  if (v === 0) catSit(c, 178, 462, 1.0, "#3d405b");
  ell(c, 150, 486, 16, 5, "#a8dadc"); tri(c, 164, 486, 178, 478, 178, 494, "#a8dadc");
  circ(c, 142, 484, 2.2, "#26435e");
  // Barrel whose paint changes.
  c.fillStyle = v === 0 ? "#2a9d8f" : "#e76f51";
  rr(c, 500, 430, 46, 62, 10); c.fill();
  c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(500, 446, 46, 6); c.fillRect(500, 470, 46, 6);
  starShape(c, 523, 460, 10, "#ffe9a8");
  // Lamp post at the right edge.
  seg(c, 566, 492, 566, 402, "#26435e", 6);
  rr(c, 552, 374, 28, 34, 5); c.fillStyle = "#26435e"; c.fill();
  lanternGlow(c, 566, 391, 40);
}

/* ---------------- Chapter 2: Night Market (9 differences) ---------------- */
function paintMarket(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#1d2447"); sky.addColorStop(0.6, "#33295c"); sky.addColorStop(1, "#4a3060");
  c.fillStyle = sky; c.fillRect(0, 0, 596, 500);
  const rnd = mulberry(97);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 596, y = rnd() * 190;
    circ(c, x, y, rnd() * 1.7 + 0.6, "rgba(255,244,214," + (0.35 + rnd() * 0.6).toFixed(2) + ")");
  }
  circ(c, 538, 58, 26, "#f6ead2"); circ(c, 526, 50, 22, "#232a52");
  // Rooftop silhouettes.
  c.fillStyle = "#171d38";
  c.fillRect(0, 150, 120, 350); c.fillRect(470, 138, 126, 362);
  tri(c, -10, 152, 130, 152, 60, 104, "#171d38");
  tri(c, 460, 140, 606, 140, 533, 92, "#171d38");
  for (let i = 0; i < 7; i++) windowPane(c, 18 + (i % 3) * 36, 196 + Math.floor(i / 3) * 62, 17, 23, i % 2 === 0);
  for (let i = 0; i < 6; i++) windowPane(c, 492 + (i % 2) * 52, 190 + Math.floor(i / 2) * 66, 17, 23, i % 3 !== 0);
  // String lights across the lane; one bulb is missing when changed.
  for (let strand = 0; strand < 2; strand++) {
    const yBase = 66 + strand * 52, sag = 44 - strand * 8;
    c.beginPath(); c.moveTo(-6, yBase);
    c.quadraticCurveTo(298, yBase + sag * 2, 602, yBase - 8);
    c.strokeStyle = "rgba(20,16,40,0.9)"; c.lineWidth = 2.6; c.stroke();
    const bulbCols = ["#ffd166", "#ef7aa0", "#7fe0c3", "#ffb84d", "#a8c8ff"];
    for (let i = 0; i < 11; i++) {
      const t = 0.045 + i * 0.091;
      const x = -6 + 608 * t;
      const y = yBase + sag * 2 * 2 * t * (1 - t) - 8 * t;
      if (strand === 0 && i === 5 && v === 1) continue;
      seg(c, x, y, x, y + 9, "#141028", 2.4);
      lanternGlow(c, x, y + 17, 21, bulbCols[(i + strand) % bulbCols.length]);
      circ(c, x, y + 17, 6.5, bulbCols[(i + strand) % bulbCols.length]);
    }
  }
  // Ground.
  c.fillStyle = "#3a2b4d"; c.fillRect(0, 428, 596, 72);
  c.fillStyle = "rgba(255,209,102,0.14)";
  ell(c, 150, 466, 130, 20, "rgba(255,209,102,0.12)");
  ell(c, 450, 466, 130, 20, "rgba(255,209,102,0.12)");
  const stones = mulberry(7);
  for (let i = 0; i < 26; i++) ell(c, stones() * 596, 438 + stones() * 54, 12 + stones() * 16, 4.5, "rgba(255,255,255,0.07)");
  // Left stall: striped awning, its stripes recolor when changed.
  seg(c, 66, 430, 66, 196, "#5b4030", 8); seg(c, 262, 430, 262, 196, "#5b4030", 8);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? "#f6ead2" : (v === 0 ? "#1f9d8a" : "#7b5ea7");
    c.beginPath();
    c.moveTo(48 + i * 33, 196); c.lineTo(48 + (i + 1) * 33, 196);
    c.lineTo(64 + (i + 1) * 30, 138); c.lineTo(64 + i * 30, 138);
    c.closePath(); c.fill();
    circ(c, 64 + i * 33, 198, 16, c.fillStyle);
  }
  c.fillStyle = "#6b4a35"; c.fillRect(52, 356, 224, 16);
  c.fillStyle = "#54382a"; c.fillRect(60, 372, 208, 58);
  // Goods: bread, jars, cloth bolts.
  for (let i = 0; i < 4; i++) ell(c, 86 + i * 34, 346, 16, 10, "#e0aa6e", -0.2);
  for (let i = 0; i < 3; i++) {
    rr(c, 216 + i * 20, 322, 15, 34, 5);
    c.fillStyle = ["#ef7aa0", "#ffd166", "#7fe0c3"][i]; c.fill();
  }
  for (let i = 0; i < 3; i++) { c.fillStyle = ["#b5523c", "#2a9d8f", "#e9c46a"][i]; c.fillRect(74 + i * 8, 388 + i * 12, 86, 10); }
  // Vendor with a hat that changes color.
  ell(c, 205, 330, 27, 34, "#8c4a63");
  circ(c, 205, 284, 19, "#f2c49b");
  ell(c, 205, 268, 30, 8, v === 0 ? "#ffd166" : "#4a90d9");
  rr(c, 188, 240, 34, 28, 8); c.fillStyle = v === 0 ? "#ffd166" : "#4a90d9"; c.fill();
  circ(c, 198, 284, 2.4, "#2b2118"); circ(c, 212, 284, 2.4, "#2b2118");
  c.beginPath(); c.arc(205, 290, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = "#2b2118"; c.lineWidth = 2.4; c.stroke();
  seg(c, 184, 326, 156, 350, "#8c4a63", 11); seg(c, 226, 326, 248, 344, "#8c4a63", 11);
  // Hanging sign: moon becomes a star.
  seg(c, 298, 118, 298, 142, "#141028", 3);
  rr(c, 266, 142, 64, 58, 9); c.fillStyle = "#26435e"; c.fill();
  c.strokeStyle = "#ffd166"; c.lineWidth = 3; rr(c, 266, 142, 64, 58, 9); c.stroke();
  if (v === 0) { circ(c, 298, 171, 16, "#ffe9a8"); circ(c, 307, 165, 13, "#26435e"); }
  else starShape(c, 298, 171, 18, "#ffe9a8");
  // Right stall.
  seg(c, 356, 430, 356, 210, "#5b4030", 8); seg(c, 548, 430, 548, 210, "#5b4030", 8);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? "#f6ead2" : "#b5523c";
    c.beginPath();
    c.moveTo(340 + i * 37, 210); c.lineTo(340 + (i + 1) * 37, 210);
    c.lineTo(354 + (i + 1) * 34, 152); c.lineTo(354 + i * 34, 152);
    c.closePath(); c.fill();
    circ(c, 358 + i * 37, 212, 18, c.fillStyle);
  }
  c.fillStyle = "#6b4a35"; c.fillRect(342, 362, 220, 16);
  c.fillStyle = "#54382a"; c.fillRect(350, 378, 204, 52);
  // Shelf jars; the tall jar changes color.
  c.fillStyle = "#7a5a44"; c.fillRect(468, 300, 86, 8);
  const jarCols = ["#7fe0c3", "#ef7aa0", "#a8c8ff"];
  for (let i = 0; i < 3; i++) {
    rr(c, 476 + i * 27, 268, 20, 32, 6);
    c.fillStyle = i === 1 && v === 1 ? "#ffd166" : jarCols[i]; c.fill();
    c.fillStyle = "#5b4030"; c.fillRect(480 + i * 27, 262, 12, 7);
  }
  // Hanging lanterns; the round one turns diamond-shaped.
  seg(c, 392, 210, 392, 238, "#141028", 2.6);
  lanternGlow(c, 392, 262, 44);
  ell(c, 392, 262, 19, 24, "#ffb84d");
  seg(c, 376, 250, 408, 250, "#b5523c", 3); seg(c, 376, 274, 408, 274, "#b5523c", 3);
  seg(c, 470, 152, 470, 176, "#141028", 2.6);
  lanternGlow(c, 470, 196, 46);
  if (v === 0) ell(c, 470, 196, 20, 25, "#ef7aa0");
  else tri(c, 470, 166, 496, 196, 470, 228, "#ef7aa0"), tri(c, 470, 166, 444, 196, 470, 228, "#e05d8a");
  seg(c, 452, 196, 488, 196, "#8c4a63", 3);
  // Poster on the right wall: fish becomes a bird.
  rr(c, 516, 232, 52, 68, 4); c.fillStyle = "#f6ead2"; c.fill();
  c.strokeStyle = "#b5523c"; c.lineWidth = 3; rr(c, 516, 232, 52, 68, 4); c.stroke();
  if (v === 0) {
    ell(c, 540, 266, 15, 9, "#2a9d8f");
    tri(c, 553, 266, 564, 256, 564, 276, "#1f7a6b");
    circ(c, 532, 263, 2.4, "#17352f");
  } else {
    ell(c, 542, 268, 13, 10, "#4a90d9");
    circ(c, 532, 258, 7, "#4a90d9");
    tri(c, 526, 258, 516, 262, 526, 265, "#ffd166");
    ell(c, 546, 266, 8, 5, "#2f6fb3", -0.4);
  }
  c.fillStyle = "#8c4a63"; c.fillRect(526, 286, 32, 5);
  // Fruit crates in front; the apple pile turns green.
  c.fillStyle = "#8a6844"; c.fillRect(64, 448, 118, 42); c.fillRect(404, 448, 118, 42);
  c.strokeStyle = "#6e5232"; c.lineWidth = 3;
  c.strokeRect(64, 448, 118, 42); c.strokeRect(404, 448, 118, 42);
  const fruit = mulberry(31);
  for (let i = 0; i < 14; i++) {
    const x = 78 + fruit() * 92, y = 436 + fruit() * 16;
    circ(c, x, y, 10, v === 0 ? "#e63946" : "#7ac74f");
    seg(c, x, y - 9, x + 3, y - 15, "#4a6b35", 2.4);
  }
  for (let i = 0; i < 12; i++) circ(c, 418 + fruit() * 92, 436 + fruit() * 16, 10, "#f49f45");
  // Baskets and a stool between the stalls.
  ell(c, 310, 462, 30, 16, "#c99a5b"); ell(c, 310, 452, 30, 9, "#e0bc82");
  for (let i = 0; i < 5; i++) circ(c, 292 + i * 10, 448, 7, ["#ef7aa0", "#ffd166", "#ffffff", "#b388ff", "#7fe0c3"][i]);
  // Market cat on the right crate, missing when changed.
  if (v === 0) catSit(c, 390, 424, 0.92, "#f0e6d2");
  // Shopper silhouette, center lane.
  ell(c, 322, 392, 20, 34, "#2f6fb3");
  circ(c, 322, 348, 15, "#c98a5e");
  ell(c, 322, 336, 21, 8, "#26435e");
  seg(c, 306, 388, 288, 420, "#2f6fb3", 10); seg(c, 338, 388, 354, 414, "#2f6fb3", 10);
  rr(c, 346, 410, 24, 28, 5); c.fillStyle = "#e9c46a"; c.fill();
}

/* ------------- Chapter 3: Observatory Garden (12 differences) ------------- */
function paintObservatory(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#0e1738"); sky.addColorStop(0.62, "#22335f"); sky.addColorStop(1, "#35507a");
  c.fillStyle = sky; c.fillRect(0, 0, 596, 500);
  const rnd = mulberry(123);
  for (let i = 0; i < 170; i++) {
    const x = rnd() * 596, y = rnd() * 330;
    circ(c, x, y, rnd() * 1.6 + 0.5, "rgba(255,248,225," + (0.3 + rnd() * 0.7).toFixed(2) + ")");
  }
  // Constellation, one star short when changed.
  const cons = [[66, 66], [96, 92], [128, 74], [152, 112], [118, 138], [82, 126]];
  c.strokeStyle = "rgba(168,200,255,0.55)"; c.lineWidth = 1.8;
  c.beginPath();
  cons.forEach((p, i) => { if (i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); });
  c.stroke();
  cons.forEach((p, i) => {
    if (i === 1 && v === 1) return;
    starShape(c, p[0], p[1], i === 1 ? 10 : 7, "#fff3c4");
  });
  // Comet; its tail vanishes when changed.
  if (v === 0) {
    const g = c.createLinearGradient(318, 96, 392, 58);
    g.addColorStop(0, "rgba(168,216,255,0)");
    g.addColorStop(1, "rgba(168,216,255,0.85)");
    c.strokeStyle = g; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(322, 94); c.lineTo(388, 60); c.stroke();
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(330, 104); c.lineTo(388, 62); c.stroke();
  }
  lanternGlow(c, 394, 58, 30, "#eaf6ff");
  circ(c, 394, 58, 8, "#ffffff");
  // Ringed planet; the ring is gone when changed.
  if (v === 0) {
    c.save(); c.translate(492, 86); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, 58, 16, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = "#e9c46a"; c.lineWidth = 8; c.stroke();
    c.restore();
  }
  circ(c, 492, 86, 32, "#e8a87c");
  c.save(); c.beginPath(); c.arc(492, 86, 32, 0, Math.PI * 2); c.clip();
  c.fillStyle = "#d98c5f"; c.fillRect(460, 74, 64, 9); c.fillRect(460, 94, 64, 8);
  c.fillStyle = "#f2c49b"; c.fillRect(460, 84, 64, 7);
  ell(c, 506, 100, 11, 6, "#c96f4a");
  c.restore();
  if (v === 0) {
    c.save(); c.translate(492, 86); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, 58, 16, 0, 0, Math.PI);
    c.strokeStyle = "#f2d492"; c.lineWidth = 8; c.stroke();
    c.restore();
  }
  circ(c, 428, 140, 7, "#a8dadc"); circ(c, 552, 158, 5, "#efc3d8");
  // Distant hills and garden ground.
  ell(c, 110, 402, 230, 74, "#1e3a34");
  ell(c, 500, 408, 220, 80, "#24443a");
  c.fillStyle = "#2c5240"; c.fillRect(0, 408, 596, 92);
  const grass = mulberry(55);
  c.strokeStyle = "rgba(140,220,170,0.5)"; c.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = grass() * 596, y = 420 + grass() * 74;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 8); c.stroke();
  }
  // Observatory tower with dome and telescope.
  c.fillStyle = "#d9d3c3"; c.fillRect(196, 238, 128, 186);
  c.fillStyle = "#c4bba6";
  for (let y = 262; y < 420; y += 30) c.fillRect(196, y, 128, 4);
  windowPane(c, 222, 300, 24, 34, true);
  windowPane(c, 276, 300, 24, 34, false);
  c.fillStyle = "#6b4a35"; rr(c, 244, 366, 34, 58, 14); c.fill();
  circ(c, 270, 396, 3.4, "#ffd166");
  c.beginPath(); c.arc(260, 240, 74, Math.PI, 0); c.closePath();
  c.fillStyle = "#7fb3c8"; c.fill();
  c.strokeStyle = "rgba(38,67,94,0.5)"; c.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.arc(260, 240, 74, Math.PI, 0); c.stroke();
    seg(c, 260 + i * 30, 240, 260 + i * 13, 172, "rgba(38,67,94,0.4)", 3);
  }
  // Dome slit and the telescope poking out; its tube changes color.
  c.save();
  c.beginPath(); c.arc(260, 240, 74, Math.PI, 0); c.closePath(); c.clip();
  c.fillStyle = "#16283f"; c.fillRect(246, 158, 30, 86);
  c.restore();
  c.save(); c.translate(262, 196); c.rotate(-0.62);
  rr(c, -8, -11, 96, 22, 9); c.fillStyle = v === 0 ? "#e9c46a" : "#c77dbb"; c.fill();
  rr(c, 78, -14, 18, 28, 6); c.fillStyle = "#26435e"; c.fill();
  rr(c, -22, -7, 16, 14, 5); c.fillStyle = "#26435e"; c.fill();
  c.restore();
  // Weather vane on the dome; the arrow flips.
  seg(c, 330, 196, 330, 150, "#26435e", 4);
  circ(c, 330, 196, 5, "#ffd166");
  const dir = v === 0 ? 1 : -1;
  seg(c, 330 - 24 * dir, 140, 330 + 24 * dir, 140, "#ffd166", 4);
  tri(c, 330 + 24 * dir, 140, 330 + 10 * dir, 132, 330 + 10 * dir, 148, "#ffd166");
  starShape(c, 330, 124, 9, "#ffe9a8");
  // Greenhouse, right; one pane goes dark.
  c.fillStyle = "rgba(168,216,230,0.32)"; c.fillRect(420, 286, 132, 132);
  tri(c, 412, 288, 560, 288, 486, 232, "rgba(168,216,230,0.4)");
  c.strokeStyle = "#9fc6c0"; c.lineWidth = 4;
  c.strokeRect(420, 286, 132, 132);
  seg(c, 412, 288, 486, 232, "#9fc6c0", 4); seg(c, 560, 288, 486, 232, "#9fc6c0", 4);
  seg(c, 464, 286, 464, 418, "#9fc6c0", 3); seg(c, 508, 286, 508, 418, "#9fc6c0", 3);
  seg(c, 420, 330, 552, 330, "#9fc6c0", 3); seg(c, 420, 374, 552, 374, "#9fc6c0", 3);
  c.fillStyle = v === 0 ? "rgba(255,209,102,0.85)" : "rgba(30,50,80,0.75)";
  c.fillRect(468, 334, 36, 36);
  // Plants inside the glass.
  for (let i = 0; i < 5; i++) {
    const x = 438 + i * 26;
    seg(c, x, 416, x, 388, "#3f7d4e", 4);
    ell(c, x - 8, 392, 10, 5, "#57a773", -0.6);
    ell(c, x + 8, 386, 10, 5, "#6fbf8a", 0.6);
    circ(c, x, 382, 6, ["#ef7aa0", "#ffd166", "#ffffff", "#b388ff", "#ff9f68"][i]);
  }
  ell(c, 486, 272, 34, 20, "rgba(120,190,140,0.75)");
  // Apple tree, far right; one apple is picked.
  seg(c, 566, 424, 562, 330, "#5b4030", 13);
  seg(c, 564, 356, 532, 322, "#5b4030", 8);
  circ(c, 548, 292, 46, "#2f6b45"); circ(c, 578, 316, 38, "#35754c"); circ(c, 520, 322, 34, "#2a5f3e");
  const apples = [[528, 278], [562, 262], [584, 300], [540, 318], [570, 332], [512, 300]];
  apples.forEach((p, i) => {
    if (i === 1 && v === 1) return;
    circ(c, p[0], p[1], 7, "#e63946");
    seg(c, p[0], p[1] - 6, p[0] + 3, p[1] - 11, "#4a6b35", 2.2);
  });
  // Owl tree, left; the owl's eyes close.
  seg(c, 74, 430, 82, 316, "#4a3628", 15);
  seg(c, 80, 352, 128, 318, "#4a3628", 9);
  seg(c, 78, 332, 34, 298, "#4a3628", 8);
  circ(c, 66, 272, 52, "#24503c"); circ(c, 112, 292, 40, "#2a5f45"); circ(c, 30, 300, 36, "#1f4634");
  ell(c, 104, 306, 17, 21, "#8a6844");
  circ(c, 104, 284, 15, "#a67c52");
  tri(c, 92, 276, 98, 262, 102, 276, "#8a6844");
  tri(c, 116, 276, 110, 262, 106, 276, "#8a6844");
  ell(c, 104, 310, 11, 14, "#e8d9b8");
  if (v === 0) {
    circ(c, 98, 284, 5.5, "#ffffff"); circ(c, 110, 284, 5.5, "#ffffff");
    circ(c, 98, 284, 2.8, "#221a12"); circ(c, 110, 284, 2.8, "#221a12");
  } else {
    seg(c, 93, 284, 103, 284, "#221a12", 3);
    seg(c, 105, 284, 115, 284, "#221a12", 3);
  }
  tri(c, 100, 290, 108, 290, 104, 296, "#ffb84d");
  // Fountain, center foreground; one water arc stops.
  ell(c, 298, 468, 74, 20, "#7fb3c8");
  ell(c, 298, 462, 74, 20, "#a8dadc");
  ell(c, 298, 460, 58, 14, "#5b9db8");
  seg(c, 298, 462, 298, 414, "#9fc6c0", 10);
  ell(c, 298, 412, 30, 9, "#a8dadc");
  circ(c, 298, 398, 9, "#ffe9a8");
  c.strokeStyle = "rgba(190,235,255,0.9)"; c.lineWidth = 3.4; c.lineCap = "round";
  c.beginPath(); c.moveTo(298, 402); c.quadraticCurveTo(258, 414, 244, 456); c.stroke();
  if (v === 0) {
    c.beginPath(); c.moveTo(298, 402); c.quadraticCurveTo(338, 414, 352, 456); c.stroke();
  }
  c.beginPath(); c.moveTo(298, 402); c.quadraticCurveTo(298, 428, 298, 454); c.stroke();
  // Flower beds; the tall sunflower turns purple.
  const beds = mulberry(19);
  for (let i = 0; i < 34; i++) {
    const left = i < 17;
    const x = left ? 16 + beds() * 150 : 424 + beds() * 156;
    const y = 448 + beds() * 40;
    seg(c, x, y + 10, x, y, "#3f7d4e", 2.6);
    circ(c, x, y - 3, 5.5, ["#ef7aa0", "#ffd166", "#ffffff", "#b388ff", "#ff9f68"][i % 5]);
  }
  seg(c, 150, 486, 150, 438, "#3f7d4e", 5);
  ell(c, 138, 462, 13, 6, "#57a773", -0.5);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    ell(c, 150 + Math.cos(a) * 17, 428 + Math.sin(a) * 17, 10, 5.5,
      v === 0 ? "#ffd166" : "#b388ff", a);
  }
  circ(c, 150, 428, 13, "#7a4a21");
  // Fox by the path; its tail tip changes.
  ell(c, 404, 470, 30, 16, "#e07a3f");
  circ(c, 374, 458, 14, "#e07a3f");
  tri(c, 364, 450, 368, 434, 374, 448, "#e07a3f");
  tri(c, 378, 448, 386, 434, 388, 450, "#e07a3f");
  ell(c, 362, 464, 10, 7, "#fdf0dd");
  circ(c, 370, 456, 2.6, "#221a12");
  seg(c, 388, 482, 388, 494, "#c45f2a", 7); seg(c, 418, 482, 418, 494, "#c45f2a", 7);
  c.beginPath(); c.moveTo(430, 466); c.quadraticCurveTo(462, 452, 466, 478);
  c.quadraticCurveTo(452, 494, 432, 482); c.closePath();
  c.fillStyle = "#e07a3f"; c.fill();
  ell(c, 462, 472, 10, 9, v === 0 ? "#fdf0dd" : "#3d405b", 0.5);
  // Path lanterns; the right one goes dark.
  [[206, 462], [520, 462]].forEach((p, i) => {
    seg(c, p[0], p[1] + 30, p[0], p[1] - 16, "#26435e", 5);
    rr(c, p[0] - 11, p[1] - 34, 22, 26, 4); c.fillStyle = "#26435e"; c.fill();
    if (!(i === 1 && v === 1)) lanternGlow(c, p[0], p[1] - 21, 36);
    else circ(c, p[0], p[1] - 21, 6, "#33506b");
  });
  // Stepping stones to the door.
  ell(c, 262, 448, 26, 8, "#8fa5ad"); ell(c, 252, 472, 32, 9, "#7e939d"); ell(c, 266, 494, 38, 9, "#8fa5ad");
}

const CHAPTERS = [
  {
    id: "harbor", name: "Harbor Dawn", sub: "Chapter 1 · Gentle", seconds: 180,
    paint: paintHarbor, accent: "#ffd166",
    diffs: [
      { x: 116, y: 86, r: 34, label: "The lighthouse flag changed color" },
      { x: 158, y: 68, r: 34, label: "A gull flew away" },
      { x: 502, y: 76, r: 46, label: "The sun lost its rays" },
      { x: 344, y: 263, r: 34, label: "A cottage window went dark" },
      { x: 462, y: 360, r: 42, label: "The sail lost its red stripe" },
      { x: 178, y: 448, r: 38, label: "The dock cat slipped away" },
      { x: 523, y: 460, r: 38, label: "The barrel was repainted" },
    ],
  },
  {
    id: "market", name: "Night Market", sub: "Chapter 2 · Busy", seconds: 210,
    paint: paintMarket, accent: "#ef7aa0",
    diffs: [
      { x: 298, y: 122, r: 34, label: "A string-light bulb went out" },
      { x: 140, y: 168, r: 46, label: "The awning stripes changed color" },
      { x: 205, y: 258, r: 38, label: "The vendor's hat changed color" },
      { x: 298, y: 171, r: 38, label: "The sign's moon became a star" },
      { x: 470, y: 196, r: 40, label: "The round lantern turned diamond" },
      { x: 542, y: 264, r: 36, label: "The poster's fish became a bird" },
      { x: 513, y: 284, r: 34, label: "A shelf jar changed color" },
      { x: 390, y: 410, r: 36, label: "The market cat wandered off" },
      { x: 122, y: 442, r: 46, label: "The apples turned green" },
    ],
  },
  {
    id: "observatory", name: "Observatory Garden", sub: "Chapter 3 · Keen eyes", seconds: 240,
    paint: paintObservatory, accent: "#a8c8ff",
    diffs: [
      { x: 96, y: 92, r: 32, label: "A constellation star faded" },
      { x: 356, y: 78, r: 42, label: "The comet lost its tail" },
      { x: 492, y: 86, r: 52, label: "The planet lost its ring" },
      { x: 292, y: 172, r: 44, label: "The telescope changed color" },
      { x: 330, y: 138, r: 34, label: "The weather vane flipped" },
      { x: 104, y: 284, r: 34, label: "The owl closed its eyes" },
      { x: 562, y: 262, r: 34, label: "An apple was picked" },
      { x: 486, y: 352, r: 38, label: "A greenhouse pane went dark" },
      { x: 338, y: 430, r: 40, label: "A fountain arc stopped" },
      { x: 150, y: 428, r: 38, label: "The sunflower turned purple" },
      { x: 456, y: 470, r: 36, label: "The fox's tail tip darkened" },
      { x: 520, y: 441, r: 36, label: "A path lantern went out" },
    ],
  },
];
