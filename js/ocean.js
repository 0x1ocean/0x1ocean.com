import { $, rnd, pick, reduced } from "./util.js";
import { logLine } from "./log.js";

// ================= ocean =================
const sea = $("sea"), g = sea.getContext("2d");
const RAMP = " .,-~:=+*#%@";
let W, H, fs, cw, chh, cols, rows, horizon, stars = [], ripples = [], storm = 1, mouse = null, seaRows = [], seaOn = true;
function sizeSea() {
  const r = sea.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height;
  sea.width = W * dpr; sea.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  fs = W < 600 ? 11 : 13;
  g.font = `${fs}px "JetBrains Mono", monospace`;
  cw = g.measureText("M").width; chh = fs * 1.2;
  cols = Math.ceil(W / cw); rows = Math.ceil(H / chh);
  const hero = document.querySelector(".hero").getBoundingClientRect();
  horizon = Math.min(rows - 4, Math.max(Math.floor(rows * .42), Math.ceil((hero.bottom - r.top + 14) / chh)));
  const hc0 = (hero.left - r.left - 8) / cw, hc1 = (hero.right - r.left + 8) / cw, hr1 = (hero.bottom - r.top + 4) / chh;
  stars = Array.from({ length: Math.floor(cols * horizon / 34) }, () => ({
    c: Math.random() * cols | 0, r: 1 + Math.random() * (horizon - 2) | 0, p: rnd(0, 6.28), ch: pick("..·+") }))
    .filter(s => !(s.c >= hc0 && s.c <= hc1 && s.r <= hr1));
}
// The real moon: today's phase. 0 = new, .5 = full (a mean synodic month from a known new moon).
function moonPhase(now = Date.now()) {
  const SYNODIC = 29.530588853, NEW = Date.UTC(2000, 0, 6, 18, 14);
  const days = (now - NEW) / 864e5;
  return ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
}
const PHASES = ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"];
export function moonInfo() {
  const p = moonPhase();
  return { name: PHASES[Math.floor(p * 8 + .5) % 8], lit: Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100),
           toFull: Math.round(((.5 - p + 1) % 1) * 29.530588853) % 30 };
}
const phase = moonPhase(), lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;
// Is this point of the disk (dx, dy in -1..1) in sunlight tonight?
function sunlit(dx, dy) {
  const term = Math.cos(2 * Math.PI * phase) * Math.sqrt(Math.max(0, 1 - dy * dy));
  return phase < .5 ? dx > term : dx < -term;
}
function moonPos() { if (W < 600) return { c: -99, r: -99, rad: 0 }; return { c: Math.floor(cols * .8), r: Math.max(4, Math.floor(horizon * .34)), rad: Math.max(3, Math.floor(horizon * .16)) }; }
function wave(x, z, t) {
  return storm * (Math.sin(x * 1.3 + z * .9 + t * .9) * .5 + Math.sin(x * .6 - z * 1.6 + t * 1.25) * .33 + Math.sin((x + z) * 2.4 - t * 2.1) * .17);
}
function drawSea(t) {
  g.clearRect(0, 0, W, H);
  g.textBaseline = "top";
  g.font = `${fs}px "JetBrains Mono", monospace`;
  seaRows = [];
  g.fillStyle = "#7c7c7c";
  for (const s of stars) { g.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * .5 + s.p)); g.fillText(s.ch, s.c * cw, s.r * chh); }
  const m = moonPos();
  g.fillStyle = "#ffffff"; g.globalAlpha = 1;
  for (let r = m.r - m.rad; r <= m.r + m.rad; r++) {
    let line = "", x0 = -1;
    for (let c = m.c - m.rad * 2; c <= m.c + m.rad * 2; c++) {
      const d = Math.hypot((c - m.c) / 2, r - m.r) / m.rad;
      if (d <= 1) {
        if (x0 < 0) x0 = c;
        line += !sunlit((c - m.c) / 2 / m.rad, (r - m.r) / m.rad) ? " " : Math.sin(c * 1.7) * Math.sin(r * 2.3) > .55 ? "%" : d > .85 ? "o" : "@";
      }
      else if (x0 >= 0) line += " ";
    }
    if (x0 >= 0 && line.trim()) { const s = line.trimEnd(); g.fillText(s, x0 * cw, r * chh); seaRows.push({ x: x0 * cw, y: r * chh, s, c: "#ffffff" }); }
  }
  for (let r = horizon; r < rows; r++) {
    const d = r - horizon + 1, near = d / (rows - horizon), z = 9 / (d + 1) + .45;
    let row = "", glint = "";
    for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2) * z * .09;
      let h = wave(x, z * 1.4 + t * .6, t) + Math.sin(c * .37 + r * 1.3 + t * 1.7) * .12;
      for (const p of ripples) {
        const dist = Math.hypot((c - p.c) * .5, r - p.r), age = t - p.t;
        if (dist < age * 9) h += Math.sin(dist * .8 - age * 7) * Math.exp(-age * .9) * Math.exp(-dist * .04) * 1.4;
      }
      if (mouse && mouse.r >= horizon) {
        const dist = Math.hypot((c - mouse.c) * .5, r - mouse.r);
        if (dist < 6) h += Math.sin(dist * 1.2 - t * 6) * (1 - dist / 6) * .5;
      }
      const shade = Math.max(0, Math.min(1, (h + 1) / 2 * (.35 + near * .55)));
      if (lit > .08 && Math.abs(c - m.c) < (2 + near * 7) * lit && h > -.2 && Math.sin(c * 3.1 + r * 7.7 + t * 4) > -.4) { glint += h > .5 ? "=" : "-"; row += " "; }
      else { glint += " "; row += RAMP[Math.round(shade * (RAMP.length - 1))]; }
    }
    const v = Math.round(70 + near * 160);
    const col = `rgb(${v},${v},${v})`;
    g.fillStyle = col; g.fillText(row, 0, r * chh);
    g.fillStyle = "#ffffff"; g.fillText(glint, 0, r * chh);
    seaRows.push({ x: 0, y: r * chh, s: row, c: col }, { x: 0, y: r * chh, s: glint, c: "#ffffff" });
  }
}
let last = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (!seaOn || document.hidden || ts - last < 33) return;
  last = ts;
  ripples = ripples.filter(p => ts / 1000 - p.t < 5);
  drawSea(ts / 1000);
}
const toCell = e => { const r = sea.getBoundingClientRect(); return { c: (e.clientX - r.left) / cw, r: (e.clientY - r.top) / chh }; };
sea.addEventListener("pointerdown", e => {
  const p = toCell(e);
  ripples.push({ c: p.c, r: Math.max(p.r, horizon + 1), t: performance.now() / 1000 });
  logLine(`<span class="strong">splash</span> at (${p.c | 0},${p.r | 0})`);
});
sea.addEventListener("pointermove", e => { mouse = toCell(e); });
sea.addEventListener("pointerleave", () => { mouse = null; });

export function startOcean() {
  sizeSea();
  new ResizeObserver(sizeSea).observe(sea);
  if (reduced) drawSea(0); else requestAnimationFrame(loop);
}
export const setStorm = v => { storm = v; };
export const setSeaOn = v => { seaOn = v; };
// The last frame as text rows, for the virus to drop.
export const seaSnapshot = () => ({ rows: seaRows, rect: sea.getBoundingClientRect(), fs, cw, chh });
