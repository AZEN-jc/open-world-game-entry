// Canvas renderer: painterly valley, landmarks, hero, cart, minimap, quest HUD.
import { WORLD, LANDMARKS, ROAD, ROAD2, RIVER, TREES, ROCKS, FLOWERS, HOUSES } from "./world.js";

export function drawWorld(ctx, cam, state, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  // sky-to-grass backdrop gradient + rolling meadow patches
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#7ec8e3"); g.addColorStop(0.25, "#a8dba8"); g.addColorStop(1, "#4e9a51");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 - cam.x, H / 2 - cam.y);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,200,0.08)" : "rgba(0,80,0,0.08)";
    ctx.beginPath();
    ctx.ellipse((i * 733) % WORLD.w, (i * 521) % WORLD.h, 320, 150, i, 0, 7); ctx.fill();
  }
  // lake + river
  ctx.fillStyle = "#3a86ff";
  ctx.beginPath(); ctx.ellipse(620, 2620, 520, 300, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#4cc9f0"; ctx.lineWidth = 90; ctx.lineCap = "round"; ctx.lineJoin = "round";
  path(ctx, RIVER); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 8; path(ctx, RIVER); ctx.stroke();
  // golden route roads
  for (const road of [ROAD, ROAD2]) {
    ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 54; path(ctx, road); ctx.stroke();
    ctx.strokeStyle = "#e9d8a6"; ctx.lineWidth = 42; path(ctx, road); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.setLineDash([26, 30]); path(ctx, road); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const f of FLOWERS) { ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill(); }
  for (const r of ROCKS) rock(ctx, r.x, r.y, r.s);
  const sorted = [...TREES].sort((a, b) => a.y - b.y);
  for (const tr of sorted) if (near(tr, cam)) tree(ctx, tr);
  for (const h of HOUSES) house(ctx, h);
  for (const lm of LANDMARKS) landmark(ctx, lm, t);
  for (const c of state.crystals) if (!c.taken) crystal(ctx, c.x, c.y, t);
  // quest beacon on the nearest crystal
  const target = state.crystals.find(c => !c.taken);
  if (target) {
    ctx.strokeStyle = "rgba(255,209,102,0.9)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(target.x, target.y, 46 + Math.sin(t * 4) * 10, 0, 7); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 44px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("▼", target.x, target.y - 80 + Math.sin(t * 4) * 8);
  }
  drawCart(ctx, state.cart, t);
  if (!state.inCart) drawHero(ctx, state.hero, t);
  // drifting fireflies / pollen for depth
  ctx.fillStyle = "rgba(255,240,170,0.85)";
  for (let i = 0; i < 70; i++) {
    const fx = cam.x + Math.sin(i * 37.7 + t * 0.4) * 640;
    const fy = cam.y + Math.cos(i * 53.3 + t * 0.3) * 420;
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, 7); ctx.fill();
  }
  ctx.restore();
  // warm vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(20,10,40,0.32)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  drawHud(ctx, state, t);
}
function near(o, cam) { return Math.abs(o.x - cam.x) < 1100 && Math.abs(o.y - cam.y) < 800; }
function path(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); }
function tree(ctx, tr) {
  ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(tr.x + 8, tr.y + 6, 30 * tr.s, 10 * tr.s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#6f4e37"; ctx.fillRect(tr.x - 5 * tr.s, tr.y - 26 * tr.s, 10 * tr.s, 30 * tr.s);
  const cols = ["#1b7a43", "#2d9d5f", "#57b25e", "#e07a5f"];
  ctx.fillStyle = cols[Math.floor(tr.hue * 4) % 4];
  for (const [dx, dy, r] of [[0, -62, 40], [-30, -38, 30], [30, -38, 30]]) {
    ctx.beginPath(); ctx.arc(tr.x + dx * tr.s, tr.y + dy * tr.s, r * tr.s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.arc(tr.x - 14 * tr.s, tr.y - 74 * tr.s, 16 * tr.s, 0, 7); ctx.fill();
}
function rock(ctx, x, y, s) {
  ctx.fillStyle = "#8d99ae"; ctx.beginPath();
  ctx.moveTo(x - 26 * s, y + 14 * s); ctx.lineTo(x - 8 * s, y - 22 * s);
  ctx.lineTo(x + 18 * s, y - 14 * s); ctx.lineTo(x + 28 * s, y + 14 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath();
  ctx.moveTo(x - 8 * s, y - 22 * s); ctx.lineTo(x + 6 * s, y - 6 * s); ctx.lineTo(x - 14 * s, y - 2 * s); ctx.closePath(); ctx.fill();
}
function house(ctx, h) {
  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.fillRect(h.x - 34, h.y + 26, 76, 12);
  ctx.fillStyle = "#fff3e0"; ctx.fillRect(h.x - 36, h.y - 18, 72, 48);
  ctx.fillStyle = h.c; ctx.beginPath();
  ctx.moveTo(h.x - 46, h.y - 16); ctx.lineTo(h.x, h.y - 58); ctx.lineTo(h.x + 46, h.y - 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5d4037"; ctx.fillRect(h.x - 9, h.y + 2, 18, 28);
  ctx.fillStyle = "#ffe082"; ctx.fillRect(h.x - 28, h.y - 6, 14, 14); ctx.fillRect(h.x + 15, h.y - 6, 14, 14);
}
function landmark(ctx, lm, t) {
  const { x, y } = lm;
  ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(x, y + 40, 110, 24, 0, 0, 7); ctx.fill();
  if (lm.kind === "castle") {
    ctx.fillStyle = "#6c757d"; ctx.fillRect(x - 90, y - 120, 180, 160);
    for (const dx of [-90, 55]) { ctx.fillRect(x + dx, y - 210, 55, 250); battlements(ctx, x + dx, y - 210, 55); }
    battlements(ctx, x - 90, y - 120, 180);
    ctx.fillStyle = "#343a40"; ctx.beginPath(); ctx.arc(x, y + 40, 34, Math.PI, 0); ctx.fillRect(x - 34, y + 8, 68, 34); ctx.fill();
    flag(ctx, x - 62, y - 210, "#e63946", t); flag(ctx, x + 82, y - 210, "#e63946", t);
    ctx.fillStyle = "#ffd166"; for (const dx of [-60, 0, 60]) ctx.fillRect(x + dx - 8, y - 80, 16, 26);
  } else if (lm.kind === "lighthouse") {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#ffffff" : "#e63946"; ctx.fillRect(x - 34 + i * 3, y - 190 + i * 42, 68 - i * 6, 42); }
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y - 212, 24, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,209,102,0.35)"; ctx.beginPath();
    ctx.moveTo(x, y - 212); ctx.lineTo(x + 340, y - 290 + Math.sin(t) * 60); ctx.lineTo(x + 340, y - 130 + Math.sin(t) * 60); ctx.closePath(); ctx.fill();
  } else if (lm.kind === "tower") {
    ctx.fillStyle = "#b08968"; ctx.fillRect(x - 38, y - 240, 76, 280);
    ctx.fillStyle = "#7f5539"; ctx.beginPath(); ctx.moveTo(x - 58, y - 238); ctx.lineTo(x, y - 330); ctx.lineTo(x + 58, y - 238); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y - 180, 17, 0, 7); ctx.fill();
    flag(ctx, x, y - 330, "#4361ee", t);
  } else if (lm.kind === "mountain") {
    ctx.fillStyle = "#5a6b7a"; ctx.beginPath(); ctx.moveTo(x - 260, y + 60); ctx.lineTo(x, y - 340); ctx.lineTo(x + 260, y + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 70, y - 240); ctx.lineTo(x, y - 340); ctx.lineTo(x + 70, y - 240); ctx.lineTo(x + 30, y - 268); ctx.lineTo(x, y - 238); ctx.lineTo(x - 34, y - 270); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(x + 90, y - 120, 16, 0, 7); ctx.fill(); // dragon eye glint
  } else if (lm.kind === "falls") {
    ctx.fillStyle = "#6c757d"; ctx.fillRect(x - 120, y - 160, 240, 200);
    ctx.fillStyle = "#90e0ef"; ctx.fillRect(x - 42, y - 160, 84, 210);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 8; i++) ctx.fillRect(x - 36 + i * 10, y - 150 + ((t * 260 + i * 47) % 190), 5, 34);
    ctx.fillStyle = "#caf0f8"; ctx.beginPath(); ctx.ellipse(x, y + 62, 130, 30, 0, 0, 7); ctx.fill();
  } else if (lm.kind === "windmill") {
    ctx.fillStyle = "#e9d8a6"; ctx.beginPath(); ctx.moveTo(x - 44, y + 40); ctx.lineTo(x - 24, y - 150); ctx.lineTo(x + 24, y - 150); ctx.lineTo(x + 44, y + 40); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 150); ctx.rotate(t * 0.7);
    ctx.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-8, -118, 16, 118); }
    ctx.restore();
  } else if (lm.kind === "forest") {
    for (let i = 0; i < 9; i++) tree(ctx, { x: x + (i % 3 - 1) * 110, y: y + Math.floor(i / 3) * 80 - 60, s: 1.7, hue: i / 9 });
  } else if (lm.kind === "town") {
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 44, 0, 7); ctx.stroke();
  }
  // name plate
  ctx.font = "bold 27px sans-serif"; ctx.textAlign = "center";
  const w = ctx.measureText(lm.name).width + 30;
  ctx.fillStyle = "rgba(11,16,38,0.72)"; roundRect(ctx, x - w / 2, y + 58, w, 40, 12); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.fillText(lm.name, x, y + 87);
}
function battlements(ctx, x, y, w) { ctx.fillStyle = "#495057"; for (let i = 0; i < w / 22; i++) ctx.fillRect(x + i * 22, y - 18, 14, 20); }
function flag(ctx, x, y, c, t) {
  ctx.strokeStyle = "#333"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 56); ctx.stroke();
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 56);
  ctx.lineTo(x + 46, y - 44 + Math.sin(t * 6) * 5); ctx.lineTo(x, y - 30); ctx.closePath(); ctx.fill();
}
function crystal(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x) * 8;
  ctx.fillStyle = "rgba(199,125,255,0.35)"; ctx.beginPath(); ctx.arc(x, y - 30 + bob, 44, 0, 7); ctx.fill();
  ctx.fillStyle = "#c77dff"; ctx.beginPath();
  ctx.moveTo(x, y - 78 + bob); ctx.lineTo(x + 24, y - 30 + bob); ctx.lineTo(x, y + 12 + bob); ctx.lineTo(x - 24, y - 30 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e0aaff"; ctx.beginPath();
  ctx.moveTo(x, y - 78 + bob); ctx.lineTo(x + 12, y - 30 + bob); ctx.lineTo(x, y + 12 + bob); ctx.closePath(); ctx.fill();
}
function drawHero(ctx, h, t) {
  const step = h.moving ? Math.sin(t * 14) * 7 : 0;
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(h.x, h.y + 30, 26, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#343a40"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(h.x, h.y + 4); ctx.lineTo(h.x - 12 + step, h.y + 30);
  ctx.moveTo(h.x, h.y + 4); ctx.lineTo(h.x + 12 - step, h.y + 30); ctx.stroke();
  ctx.fillStyle = "#4361ee"; roundRect(ctx, h.x - 19, h.y - 34, 38, 44, 12); ctx.fill(); // tunic
  ctx.fillStyle = "#e63946"; ctx.fillRect(h.x - 19, h.y - 8, 38, 9); // belt sash
  ctx.strokeStyle = "#f1c27d"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(h.x - 18, h.y - 26); ctx.lineTo(h.x - 34, h.y - 2 + step);
  ctx.moveTo(h.x + 18, h.y - 26); ctx.lineTo(h.x + 36, h.y - 16 - step); ctx.stroke();
  ctx.strokeStyle = "#ced4da"; ctx.lineWidth = 6; // sword
  ctx.beginPath(); ctx.moveTo(h.x + 36, h.y - 16 - step); ctx.lineTo(h.x + 58, h.y - 44 - step); ctx.stroke();
  ctx.fillStyle = "#f1c27d"; ctx.beginPath(); ctx.arc(h.x, h.y - 52, 19, 0, 7); ctx.fill(); // head
  ctx.fillStyle = "#2d6a4f"; ctx.beginPath(); ctx.moveTo(h.x - 22, h.y - 60); ctx.lineTo(h.x + 6, h.y - 102); ctx.lineTo(h.x + 24, h.y - 58); ctx.closePath(); ctx.fill(); // hood
  ctx.fillStyle = "#212529"; ctx.beginPath(); ctx.arc(h.x - 6, h.y - 52, 3, 0, 7); ctx.arc(h.x + 7, h.y - 52, 3, 0, 7); ctx.fill();
}
function drawCart(ctx, c, t) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 26, 74, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#9d4edd"; roundRect(ctx, -62, -30, 124, 58, 16); ctx.fill(); // carriage body
  ctx.fillStyle = "#ffd166"; roundRect(ctx, -62, -30, 124, 14, 7); ctx.fill();
  ctx.fillStyle = "#caf0f8"; roundRect(ctx, -34, -22, 68, 30, 8); ctx.fill(); // cabin glass
  ctx.fillStyle = "#212529";
  for (const [dx, dy] of [[-40, 30], [40, 30]]) { ctx.beginPath(); ctx.arc(dx, dy, 19, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#e9ecef";
  for (const [dx, dy] of [[-40, 30], [40, 30]]) { ctx.beginPath(); ctx.arc(dx, dy, 8, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#ffe66d"; ctx.beginPath(); ctx.arc(64, -8, 9, 0, 7); ctx.fill(); // lantern
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawHud(ctx, state, t) {
  const W = ctx.canvas.width;
  // title + quest panel
  ctx.fillStyle = "rgba(11,16,38,0.78)"; roundRect(ctx, 22, 20, 520, 128, 18); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 40px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("EMBERVALE", 44, 66);
  ctx.fillStyle = "#ffffff"; ctx.font = "24px sans-serif";
  ctx.fillText(`Quest: recover the Sky Crystals  ${state.got}/10`, 44, 104);
  ctx.fillStyle = "#c77dff"; ctx.fillText("◆".repeat(state.got) + "◇".repeat(10 - state.got), 44, 136);
  // controls strip
  ctx.fillStyle = "rgba(11,16,38,0.72)"; roundRect(ctx, 22, ctx.canvas.height - 64, 760, 44, 14); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "22px sans-serif";
  ctx.fillText(state.inCart ? "Driving the star-cart — WASD / arrows · E step out · Shift boost"
    : "WASD / arrows walk · Shift run · E ride the star-cart · follow the golden road", 40, ctx.canvas.height - 35);
  if (state.toast) {
    ctx.font = "bold 34px sans-serif"; ctx.textAlign = "center";
    const w = ctx.measureText(state.toast).width + 56;
    ctx.fillStyle = "rgba(67,97,238,0.92)"; roundRect(ctx, W / 2 - w / 2, 34, w, 58, 16); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(state.toast, W / 2, 74); ctx.textAlign = "left";
  }
  drawMinimap(ctx, state);
}
function drawMinimap(ctx, state) {
  const mw = 330, mh = 236, mx = ctx.canvas.width - mw - 22, my = 20;
  ctx.fillStyle = "rgba(11,16,38,0.82)"; roundRect(ctx, mx - 8, my - 8, mw + 16, mh + 44, 16); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 21px sans-serif"; ctx.fillText("MAP OF EMBERVALE", mx + 4, my + mh + 28);
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  ctx.fillStyle = "#2d9d5f"; ctx.fillRect(mx, my, mw, mh);
  ctx.fillStyle = "#3a86ff"; ctx.beginPath(); ctx.ellipse(mx + 620 * sx, my + 2620 * sy, 44, 26, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#4cc9f0"; ctx.lineWidth = 5; ctx.beginPath();
  RIVER.forEach(([x, y], i) => i ? ctx.lineTo(mx + x * sx, my + y * sy) : ctx.moveTo(mx + x * sx, my + y * sy)); ctx.stroke();
  for (const road of [ROAD, ROAD2]) {
    ctx.strokeStyle = "#e9d8a6"; ctx.lineWidth = 5; ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(mx + x * sx, my + y * sy) : ctx.moveTo(mx + x * sx, my + y * sy)); ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(mx + lm.x * sx, my + lm.y * sy, 5, 0, 7); ctx.fill();
    ctx.font = "15px sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(lm.name, mx + lm.x * sx + 8, my + lm.y * sy + 5);
  }
  for (const c of state.crystals) if (!c.taken) {
    ctx.fillStyle = "#e0aaff"; ctx.save(); ctx.translate(mx + c.x * sx, my + c.y * sy); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  const p = state.inCart ? state.cart : state.hero;
  ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(mx + p.x * sx, my + p.y * sy, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
}
