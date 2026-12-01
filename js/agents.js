// The agents pane: a simulation, labelled as one.
import { $, esc, rnd, pick } from "./util.js";
import { logLine } from "./log.js";
import { state, away } from "./state.js";
import { TASKS } from "./content.js";

const deck = [...TASKS].sort(() => Math.random() - .5);
export const agents = [
  { name: "claude", task: deck[0], p: rnd(0, 60), s: rnd(.6, 1.6), state: "work" },
  { name: "codex", task: deck[1], p: rnd(0, 60), s: rnd(.5, 1.4), state: "work" },
  { name: "gemini", task: deck[2], p: rnd(0, 60), s: rnd(.4, 1.2), state: "work" },
  { name: "ghost", task: "waiting for your question", p: 0, s: 0, state: "idle" },
  { name: "0x1ocean", task: "deciding what's worth building", p: 0, s: 0, state: "human" },
];
const spark = Array(28).fill(0);
function tickAgents() {
  let tps = 0;
  for (const a of agents) {
    if (a.state === "idle" || a.state === "human" || a.state === "evil" || a.name === "ghost") continue;
    if (a.state === "ask") { if (Math.random() < .25) { a.state = "work"; logLine(`<span class="strong">0x1ocean</span> → ${a.name}: "yes, ship it"`); } continue; }
    a.p += a.s * rnd(.5, 3) * (state.god ? 10 : 1);
    tps += Math.round(a.s * rnd(60, 140));
    if (Math.random() < .012) { a.state = "ask"; logLine(`<span class="warn">${a.name}</span> asks: "${pick(["which name reads better?", "ok to delete this?", "merge now or wait for CI?", "is this the end shape?"])}"`); }
    if (a.p >= 100) {
      logLine(`<span class="acc">✓</span> <span class="strong">${a.name}</span> ${esc(a.task)} <span class="mute">${pick(["CI green", "PR opened", "merged", "3 files, −120 lines"])}</span>`);
      a.p = 0; a.task = pick(TASKS.filter(t => !agents.some(b => b.task === t))); a.s = rnd(.5, 1.6);
    }
  }
  spark.push(tps); spark.shift();
  $("tps").textContent = tps.toLocaleString("en") + " tok/s";
  renderTop(tps);
}
export function renderTop(tps) {
  const bars = "▁▂▃▄▅▆▇█", max = Math.max(...spark, 1);
  const sp = spark.map(v => bars[Math.min(7, Math.floor(v / max * 7.99))]).join("");
  const tw = $("top").clientWidth < 330 ? 16 : 24;
  let s = `<span class="mute">load</span> ${sp} <span class="mute">${tps} tok/s</span>\n\n`;
  s += `<span class="mute">PID   AGENT     STATE  PROGRESS</span>\n`;
  agents.forEach((a, i) => {
    const pid = String(1337 + i * 311).padEnd(5);
    const st = { work: `<span class="acc">work </span>`, ask: `<span class="warn">ask  </span>`, idle: `<span class="mute">idle </span>`, human: `<span class="warn">human</span>`, evil: `<span class="red">EVIL </span>` }[a.state];
    const n = Math.floor(a.p / 10);
    const bar = a.state === "work" || a.state === "ask" || a.state === "evil" ? `${"█".repeat(n)}<span class="mute">${"░".repeat(10 - n)}</span>` : `<span class="mute">··········</span>`;
    const task = a.task.length > tw ? a.task.slice(0, tw - 1) + "…" : a.task;
    s += `${pid} <span class="strong">${a.name.padEnd(9)}</span> ${st}  ${bar}\n      <span class="mute">└ ${esc(task)}</span>\n`;
  });
  s += `\n<span class="mute">simulated. the real ones are busy.</span>`;
  $("top").innerHTML = s;
  $("nAgents").textContent = agents.filter(a => a.state === "work").length;
}

export function startAgents() {
  ["ghost woke up", `claude picked up: ${agents[0].task}`, `codex picked up: ${agents[1].task}`, `gemini picked up: ${agents[2].task}`]
    .forEach((m, i) => setTimeout(() => logLine(m), 200 + i * 220));
  tickAgents();
  setInterval(() => { if (!away()) tickAgents(); }, 900);
}
