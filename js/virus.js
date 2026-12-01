import { $, store, reduced } from "./util.js";
import { state } from "./state.js";
import { register } from "./shell.js";
import { logLine } from "./log.js";
import { agents, renderTop } from "./agents.js";
import { seaSnapshot, setSeaOn } from "./ocean.js";
import { VIRUS_AFTER_MS } from "./content.js";

// ================= the virus (a prank — nothing real happens) =================
// An homage to Cascade (1987), the DOS virus that made the letters on screen fall.

export async function virus() {
  if (state.infected) return;
  state.infected = true; store.set("virused", 1);
  const ctl = { stop: false };
  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); ctl.wake = () => { clearTimeout(t); r(); }; });
  const onKey = e => { if (e.key === "Escape") { ctl.stop = true; ctl.wake && ctl.wake(); } };
  addEventListener("keydown", onKey);
  $("cmd").blur();

  // a process shows up in top
  const evil = { name: "v1rus", task: "spreading", p: 0, s: 0, state: "evil" };
  agents.push(evil); renderTop(0);
  logLine(`<span class="red">unknown process v1rus (pid 31337) started</span>`);
  await wait(900);
  if (!ctl.stop) { document.body.classList.add("alarm"); await wait(reduced ? 0 : 1000); }
  document.body.classList.remove("alarm");

  // the alert
  const box = document.createElement("div");
  box.id = "virus";
  box.innerHTML = `<div class="box"><div class="head">!! SECURITY ALERT !!</div><div class="body"><div class="big">v1rus has infected your computer.</div><div id="vlog"></div></div></div>`;
  document.body.appendChild(box);
  const vlog = box.querySelector("#vlog");
  const steps = [
    ["scanning /home/you", "31,337 files"],
    ["found browser_history.sqlite", "you know why"],
    ["encrypting taxes_FINAL_final2.xlsx", "74%"],
    ["sending your memes to your boss", "done"],
    ["replacing all your tabs with spaces", "done"],
    ["deleting node_modules", "freed 48.3 GB, you're welcome"],
    ["loosening the screws that hold the letters", "..."],
  ];
  for (const [what, res] of steps) {
    if (ctl.stop) break;
    const d = document.createElement("div");
    d.textContent = `> ${what} `;
    vlog.appendChild(d);
    for (let i = 0; i < 18 && !ctl.stop; i++) { d.textContent += "."; await wait(reduced ? 0 : 22); }
    d.textContent += " " + res;
    evil.p = Math.min(100, evil.p + 15); renderTop(0);
    await wait(reduced ? 150 : 260);
  }

  // the letters fall
  if (!ctl.stop && !reduced) await cascade(ctl, wait);

  // the reveal
  box.querySelector(".box").classList.add("ok");
  box.querySelector(".head").textContent = "just kidding";
  box.querySelector(".body").innerHTML =
    `<div class="big">no virus. you're fine.</div>` +
    `nothing was scanned, sent, encrypted or deleted.\n` +
    `this was an homage to <span class="strong">Cascade (1987)</span>, the DOS virus\nthat made the letters on screen fall down.\n\n` +
    `<span class="acc">[ press any key ]</span>`;
  await new Promise(r => {
    const go = () => { removeEventListener("keydown", go); removeEventListener("pointerdown", go); r(); };
    setTimeout(() => { addEventListener("keydown", go); addEventListener("pointerdown", go); }, 250);
  });
  box.remove();
  if (fallRestore) await fallRestore();
  removeEventListener("keydown", onKey);
  agents.splice(agents.indexOf(evil), 1); renderTop(0);
  logLine(`<span class="acc">v1rus</span> <span class="mute">was a joke. a visitor survived.</span>`);
  state.infected = false;
}

let fallRestore = null;
async function cascade(ctl, wait) {
  // every visible letter on the page, with where it sits now
  const chars = [], vw = innerWidth, vh = innerHeight;
  const range = document.createRange();
  const walk = document.createTreeWalker(document.querySelector(".app"), NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    const t = n.nodeValue;
    if (!t.trim()) continue;
    const cs = getComputedStyle(n.parentElement);
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    for (let i = 0; i < t.length; i++) {
      if (/\s/.test(t[i])) continue;
      range.setStart(n, i); range.setEnd(n, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      chars.push({ ch: t[i], x: r.left, y: r.top, h: r.height, font, color: cs.color });
    }
  }
  const { rows: seaRows, rect: sr, fs, cw, chh } = seaSnapshot();
  const seaFont = `400 ${fs}px "JetBrains Mono", monospace`;
  for (const row of seaRows) for (let i = 0; i < row.s.length; i++) {
    if (row.s[i] === " " || Math.random() < .35) continue;
    const x = sr.left + row.x + i * cw, y = sr.top + row.y;
    if (y > vh || y < 0) continue;
    chars.push({ ch: row.s[i], x, y, h: chh, font: seaFont, color: row.c });
  }
  setSeaOn(false);

  const cv = document.createElement("canvas");
  cv.id = "fall";
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = vw * dpr; cv.height = vh * dpr;
  document.body.appendChild(cv);
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.textBaseline = "top";
  document.body.classList.add("infected");

  const COL = 8, pile = new Float32Array(Math.ceil(vw / COL) + 1);
  for (const ch of chars) { ch.ox = ch.x; ch.oy = ch.y; ch.vy = 0; ch.state = 0; ch.delay = 3200 * Math.pow(Math.random(), .55); ch.col = Math.max(0, Math.min(pile.length - 1, Math.round(ch.x / COL))); }
  chars.sort((a, b) => b.oy - a.oy);
  const draw = () => {
    c.clearRect(0, 0, vw, vh);
    let font = "", color = "";
    for (const ch of chars) {
      if (ch.font !== font) { c.font = font = ch.font; }
      if (ch.color !== color) { c.fillStyle = color = ch.color; }
      c.fillText(ch.ch, ch.x, ch.y);
    }
  };
  await new Promise(resolve => {
    const t0 = performance.now(); let prev = t0;
    const step = now => {
      const dt = Math.min(40, now - prev) / 1000; prev = now;
      let moving = 0;
      for (const ch of chars) {
        if (ch.state === 2) continue;
        if (ch.state === 0) { if (now - t0 < ch.delay) { moving++; continue; } ch.state = 1; }
        ch.vy += 2400 * dt; ch.y += ch.vy * dt; moving++;
        const floor = vh - pile[ch.col] - ch.h;
        if (ch.y >= floor) { ch.y = floor; ch.state = 2; pile[ch.col] += ch.h * .32; }
      }
      draw();
      if (moving && !ctl.stop) requestAnimationFrame(step);
      else { for (const ch of chars) if (ch.state !== 2) { ch.y = vh - pile[ch.col] - ch.h; pile[ch.col] += ch.h * .32; } draw(); resolve(); }
    };
    requestAnimationFrame(step);
  });

  fallRestore = () => new Promise(resolve => {
    fallRestore = null;
    for (const ch of chars) { ch.sx = ch.x; ch.sy = ch.y; ch.d = Math.random() * 350; }
    const t0 = performance.now();
    const step = now => {
      let done = true;
      for (const ch of chars) {
        const k = Math.max(0, Math.min(1, (now - t0 - ch.d) / 650));
        if (k < 1) done = false;
        const e = 1 - Math.pow(1 - k, 3);
        ch.x = ch.sx + (ch.ox - ch.sx) * e; ch.y = ch.sy + (ch.oy - ch.sy) * e;
      }
      draw();
      if (!done) requestAnimationFrame(step);
      else { document.body.classList.remove("infected"); cv.remove(); setSeaOn(true); resolve(); }
    };
    requestAnimationFrame(step);
  });
}

export function armVirus() {
  if (store.get("virused")) return;
  const tryIt = () => {
    if (state.infected || store.get("virused")) return;
    if (state.busy || state.takeover || state.vim || document.hidden || $("cmd").value || document.querySelector("#boot")) { setTimeout(tryIt, 8000); return; }
    virus();
  };
  setTimeout(tryIt, VIRUS_AFTER_MS);
}

register("virus", () => { virus(); return null; }, { hidden: true });
