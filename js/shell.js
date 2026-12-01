// The ask pane: a shell with a few commands; anything else goes to the ghost.
import { $, sleep, esc, link, rnd, reduced } from "./util.js";
import { state } from "./state.js";
import { logLine } from "./log.js";
import { agents } from "./agents.js";
import { setStorm } from "./ocean.js";
import { virus } from "./virus.js";
import { ME, KB, FALLBACK, FS } from "./content.js";

const out = $("out"), screen = $("screen"), input = $("cmd"), typed = $("typed"), prompt = $("prompt");
const phone = matchMedia("(max-width: 860px)");
let follow = false; // on a phone the page scrolls, not the pane: follow the answer once the visitor asked
const scroll = () => { screen.scrollTop = screen.scrollHeight; if (phone.matches && follow) prompt.scrollIntoView({ block: "nearest" }); };
function print(html, cls = "line") { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; out.appendChild(d); scroll(); return d; }
const cmdLink = (c, label = c) => `<span class="cmd" data-c="${esc(c)}">${esc(label)}</span>`;
const chips = list => `<div class="chips">${list.map(q => `<span class="chip" data-c="${esc(q)}">${esc(q)}</span>`).join("")}</div>`;
const ps1 = cmd => `<span class="acc">guest@0x1ocean</span>:~$ ${esc(cmd)}`;


const RU = /[а-яё]/i; // a question in Russian gets an answer in Russian
const linkify = s => esc(s).replace(/\b((?:x\.com|github\.com|banda\.so)[^\s,]*)/g, m => link(m, "https://" + m)).replace(/`([^`]+)`/g, (_, c) => cmdLink(c));

async function ghost(q) {
  const ru = RU.test(q), ql = " " + q.toLowerCase() + " ";
  let best = null, score = 0;
  for (const e of KB) { const s = e.k.filter(k => ql.includes(k)).length; if (s > score) { score = s; best = e; } }
  const ga = agents.find(a => a.name === "ghost");
  ga.state = "work"; ga.task = q.slice(0, 40); ga.p = 10;
  logLine(`<span class="strong">ghost</span> got a question`);
  const head = print(`<span class="who">ghost</span><span class="think">thinking</span>`, "ghost");
  const th = head.querySelector(".think");
  const t0 = performance.now(), spin = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  for (let i = 0; i < (reduced ? 1 : rnd(10, 22)); i++) { th.textContent = `${spin[i % 10]} thinking`; ga.p = Math.min(90, ga.p + 4); await sleep(70); }
  th.textContent = `thought for ${((performance.now() - t0) / 1000).toFixed(1)}s`;
  if (best && best.tool) { const tl = print(esc(best.tool), "line tool"); await sleep(rnd(250, 500)); tl.innerHTML += ` <span class="acc">ok</span>`; }
  else if (!best) { const tl = print(esc(`grep -ri "${q.slice(0, 24)}" ~/notes`), "line tool"); await sleep(400); tl.innerHTML += ` <span class="mute">0 matches</span>`; }
  const text = best ? best[ru ? "ru" : "en"] : FALLBACK[ru ? "ru" : "en"];
  const el = print("", "line");
  let acc = "";
  for (const w of text.split(/(\s+)/)) { acc += w; el.innerHTML = linkify(acc) + `<span class="cursor"></span>`; scroll(); if (!reduced) await sleep(rnd(12, 38)); }
  el.innerHTML = linkify(acc);
  ga.state = "idle"; ga.task = "waiting for your question"; ga.p = 0;
}

const C = {
  help: () => [
    `ask anything in plain words — the ghost answers. or:`,
    ...[["whoami", "who runs this node"], ["projects", "what I build"], ["contact", "how to reach me"], ["ls / cat", "read files"],
        ["llms", "this page, for agents"], ["storm / calm", "mess with the ocean"], ["clear", "clean the screen"], ["exit", "log out"]]
      .map(([c, d]) => `  ${cmdLink(c.split(" ")[0])}${esc(c.slice(c.split(" ")[0].length))}${" ".repeat(Math.max(1, 16 - c.length))}<span class="mute">${d}</span>`),
  ].join("\n"),
  whoami: () => ghost("who are you"),
  projects: () => ME.projects.map(([n, h, d]) => `  ${link(n, h)}${" ".repeat(Math.max(1, 15 - n.length))}<span class="mute">${esc(d)}</span>`).join("\n"),
  contact: () => ME.links.map(([n, h]) => `  ${n.padEnd(8)} ${link(h.replace(/^https?:\/\//, ""), h)}`).join("\n"),
  ls: () => Object.keys(FS).map(f => cmdLink("cat " + f, f)).join("   ") + `   ${cmdLink("llms", "llms.txt")}`,
  cat: a => FS[a] ? esc(FS[a]) : a === "llms.txt" ? C.llms() : `<span class="red">cat: ${esc(a || "")}: No such file or directory</span>`,
  llms: async () => { try { const r = await fetch("/llms.txt"); if (!r.ok) throw 0; return `<span class="mute">${esc(await r.text())}</span>`; } catch { return `see ${link("/llms.txt", "/llms.txt")}`; } },
  storm: () => { setStorm(2.4); logLine(`<span class="warn">storm warning</span> issued by a visitor`); return `the sea gets angry. ${cmdLink("calm")} to stop it.`; },
  calm: () => { setStorm(1); return "the sea settles."; },
  virus: () => { virus(); return null; },
  clear: () => { out.innerHTML = ""; return null; },
  date: () => new Date().toString(),
  sudo: () => `<span class="red">guest is not in the sudoers file. This incident will be reported.</span>`,
  rm: () => `<span class="red">nice try.</span>`,
  exit: async () => { print("logout"); await sleep(250); print("Connection to 0x1ocean.com closed.", "line mute"); await sleep(700); return `<span class="mute">…reconnected. you can't leave the ocean that easily.</span>`; },
};
C.about = C.whoami; C.links = C.contact;

const history = []; let hIdx = 0;
async function run(line) {
  const q = line.trim();
  print(ps1(line));
  if (!q || state.busy) return;
  state.busy = true; follow = true; prompt.style.visibility = "hidden";
  history.push(q); hIdx = history.length;
  const [name, ...rest] = q.split(/\s+/);
  const fn = C[name.toLowerCase()];
  try {
    if (fn && (rest.length < 2 || name === "cat")) { const res = await fn(rest.join(" ")); if (res != null) print(res); }
    else await ghost(q);
  } finally {
    state.busy = false; prompt.style.visibility = "";
    print("&nbsp;"); scroll();
  }
}

input.addEventListener("input", () => { typed.textContent = input.value; });
input.addEventListener("keydown", e => {
  if (state.infected) return;
  if (e.key === "Enter") { const v = input.value; input.value = typed.textContent = ""; run(v); }
  else if (e.key === "ArrowUp" && history.length) { hIdx = Math.max(0, hIdx - 1); input.value = typed.textContent = history[hIdx]; e.preventDefault(); }
  else if (e.key === "ArrowDown") { hIdx = Math.min(history.length, hIdx + 1); input.value = typed.textContent = history[hIdx] || ""; e.preventDefault(); }
  else if (e.key === "Tab") {
    e.preventDefault();
    const hit = Object.keys(C).filter(c => c.startsWith(input.value));
    if (input.value && hit.length === 1) input.value = typed.textContent = hit[0];
  } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); C.clear(); }
});
function focusPane(id) {
  document.querySelectorAll(".pane").forEach(p => p.classList.toggle("focus", p.id === id));
  document.querySelectorAll(".wins span").forEach(s => s.classList.toggle("on", s.dataset.p === id));
}
document.addEventListener("click", e => {
  if (state.infected) return;
  const c = e.target.closest("[data-c]");
  if (c) { if (!state.busy) run(c.dataset.c); return; }
  const w = e.target.closest(".wins span");
  if (w) { focusPane(w.dataset.p); if (w.dataset.p === "p-ask") input.focus(); return; }
  const pane = e.target.closest(".pane");
  if (pane) focusPane(pane.id);
  if (e.target.closest(".p-ask") && !getSelection().toString()) input.focus();
});

function hello() {
  print(`<span class="who">ghost</span>hey. I'm the resident agent of this node.`, "ghost");
  print(`ask me anything in plain words, or type ${cmdLink("help")}.`);
  print(chips(["who are you?", "what is banda?", "how to reach you?", "are you an AI?", "storm"]));
}

export function startShell() {
  const fab = $("fab");
  fab.addEventListener("click", () => { $("p-ask").scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => input.focus({ preventScroll: true }), 400); });
  new IntersectionObserver(([e]) => fab.classList.toggle("away", e.isIntersecting), { threshold: .25 }).observe($("p-ask"));
  hello();
  if (!phone.matches) input.focus();
}
