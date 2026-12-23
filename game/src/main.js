// Embervale: walk or drive the star-cart across one open valley, follow the
// golden road between eight landmarks, and recover ten Sky Crystals.
import { WORLD, CRYSTALS, LANDMARKS } from "./world.js";
import { drawWorld } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = {
  hero: { x: 1500, y: 1780, moving: false },
  cart: { x: 1620, y: 1780, angle: -0.4 },
  crystals: CRYSTALS, got: 0, inCart: false, toast: "", toastUntil: 0,
  seen: new Set(),
};
const keys = new Set();
addEventListener("keydown", e => {
  keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === "e") toggleCart();
  if (["arrowup", "arrowdown", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
// ?shot=N poses the game for the maker's screenshots (real renders, no editing).
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "1") { state.hero = { x: 1500, y: 1780, moving: true }; }
if (shot === "2") { state.inCart = true; state.cart = { x: 2050, y: 900, angle: -0.5 }; state.got = 3; markTaken(3); }
if (shot === "3") { state.hero = { x: 3120, y: 820, moving: true }; state.cart = { x: 3000, y: 880, angle: 0.2 }; state.got = 6; markTaken(6); }
if (shot === "4") { state.inCart = true; state.cart = { x: 2900, y: 1900, angle: 0.4 }; state.got = 8; markTaken(8); }
function markTaken(n) { state.crystals.slice(0, n).forEach(c => c.taken = true); }
function toggleCart() {
  const p = state.hero, c = state.cart;
  if (!state.inCart && Math.hypot(p.x - c.x, p.y - c.y) < 150) {
    state.inCart = true; toast("Riding the star-cart!");
  } else if (state.inCart) {
    state.inCart = false; state.hero.x = c.x + 90; state.hero.y = c.y + 40; toast("On foot again");
  }
}
function toast(msg) { state.toast = msg; state.toastUntil = performance.now() + 2600; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  step(dt);
  const p = state.inCart ? state.cart : state.hero;
  const cam = {
    x: clamp(p.x, canvas.width / 2, WORLD.w - canvas.width / 2),
    y: clamp(p.y, canvas.height / 2, WORLD.h - canvas.height / 2),
  };
  drawWorld(ctx, cam, state, t);
  requestAnimationFrame(frame);
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function step(dt) {
  const boost = keys.has("shift") ? 1.9 : 1;
  const speed = (state.inCart ? 560 : 300) * boost;
  let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const p = state.inCart ? state.cart : state.hero;
  p.moving = !!(dx || dy);
  if (dx || dy) {
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    p.x = clamp(p.x + dx * speed * dt, 60, WORLD.w - 60);
    p.y = clamp(p.y + dy * speed * dt, 60, WORLD.h - 60);
    if (state.inCart) state.cart.angle = Math.atan2(dy, dx);
  }
  for (const c of state.crystals) {
    if (!c.taken && Math.hypot(p.x - c.x, p.y - c.y) < 70) {
      c.taken = true; state.got++;
      toast(state.got >= 10 ? "All 10 Sky Crystals recovered — Embervale is saved!"
        : `Sky Crystal ${state.got}/10 recovered!`);
    }
  }
  for (const lm of LANDMARKS) {
    if (!state.seen.has(lm.name) && Math.hypot(p.x - lm.x, p.y - lm.y) < 260) {
      state.seen.add(lm.name); toast(`Discovered: ${lm.name}`);
    }
  }
  if (state.toast && performance.now() > state.toastUntil) state.toast = "";
}
requestAnimationFrame(frame);
