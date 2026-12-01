// The ask pane: a shell. Commands live in a registry that other modules fill
// (see register()); anything that isn't a command goes to the ghost.
import { $, sleep, esc, link, rnd, reduced } from "./util.js";
import { state, away } from "./state.js";
import { logLine } from "./log.js";
import { agents } from "./agents.js";
import { setStorm } from "./ocean.js";
import { ME, KB, FALLBACK, FS } from "./content.js";

const out = $("out"), screen = $("screen"), input = $("cmd"), typed = $("typed"), prompt = $("prompt");
export const phone = matchMedia("(max-width: 860px)");
let follow = false; // on a phone the page scrolls, not the pane: follow the answer once the visitor asked
export const scroll = () => { screen.scrollTop = screen.scrollHeight; if (phone.matches && follow) prompt.scrollIntoView({ block: "nearest" }); };
export function print(html, cls = "line") { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; out.appendChild(d); scroll(); return d; }
export const cmdLink = (c, label = c) => `<span class="cmd" data-c="${esc(c)}">${esc(label)}</span>`;
const chips = list => `<div class="chips">${list.map(q => `<span class="chip" data-c="${esc(q)}">${esc(q)}</span>`).join("")}</div>`;
export const user = () => state.root ? "root" : "guest";
const ps1 = cmd => `<span class="${state.root ? "red" : "acc"}">${user()}@0x1ocean</span>:~${state.root ? "#" : "$"} ${esc(cmd)}`;

// ---------- the registry ----------
// register("name", (args, line) => html | null | Promise, { help: "shown in help", hidden: true })
const REG = new Map();
export function register(names, fn, opts = {}) {
  for (const n of [].concat(names)) REG.set(n, { fn, ...opts, primary: n === [].concat(names)[0] });
}
export const has = name => REG.has(name);
export const visible = () => [...REG].filter(([, c]) => !c.hidden && c.primary).map(([n]) => n);

// ---------- the ghost ----------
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

// ---------- the everyday commands ----------
register("help", () => {
  const rows = [...REG].filter(([, c]) => !c.hidden && c.primary && c.help)
    .map(([n, c]) => `  ${cmdLink(n)}${" ".repeat(Math.max(1, 16 - n.length))}<span class="mute">${c.help}</span>`);
  const hidden = [...REG].filter(([, c]) => c.hidden && c.primary).length;
  return [`ask anything in plain words — the ghost answers. or:`, ...rows, "",
    `<span class="mute">+ ${hidden} more commands are not on this list. this is a terminal: try things.</span>`].join("\n");
}, { help: "this list" });
register(["whoami", "about"], () => state.root ? `<span class="red">root</span>. you earned it.` : ghost("who are you"), { help: "who runs this node" });
register("projects", () => ME.projects.map(([n, h, d]) => `  ${link(n, h)}${" ".repeat(Math.max(1, 15 - n.length))}<span class="mute">${esc(d)}</span>`).join("\n"), { help: "what I build" });
register(["contact", "links"], () => ME.links.map(([n, h]) => `  ${n.padEnd(8)} ${link(h.replace(/^https?:\/\//, ""), h)}`).join("\n"), { help: "how to reach me" });
register(["ls", "dir"], a => {
  const files = Object.keys(FS).filter(f => /a/.test(a) || !f.startsWith("."));
  const list = files.map(f => f.endsWith("/") ? `<span class="strong">${esc(f)}</span>` : cmdLink("cat " + f, f)).join("   ") + `   ${cmdLink("llms", "llms.txt")}`;
  return /a/.test(a) ? list : list + `\n<span class="mute">(some files start with a dot)</span>`;
}, { help: "files (try -a)" });
register("cat", a => {
  const f = a.trim();
  if (f in FS) return typeof FS[f] === "function" ? FS[f]() : esc(FS[f]);
  if (f === "llms.txt") return REG.get("llms").fn();
  return `<span class="red">cat: ${esc(f)}: No such file or directory</span>`;
}, { help: "read a file" });
register("llms", async () => { try { const r = await fetch("/llms.txt"); if (!r.ok) throw 0; return `<span class="mute">${esc(await r.text())}</span>`; } catch { return `see ${link("/llms.txt", "/llms.txt")}`; } }, { help: "this site, for agents" });
register("storm", () => { setStorm(2.4); logLine(`<span class="warn">storm warning</span> issued by a visitor`); return `the sea gets angry. ${cmdLink("calm")} to stop it.`; }, { help: "anger the ocean" });
register("calm", () => { setStorm(1); return "the sea settles."; }, { hidden: true });
register(["clear", "cls"], () => { out.innerHTML = ""; return null; }, { help: "clean the screen" });
register("date", () => new Date().toString(), { hidden: true });
register(["exit", "logout"], async () => { print("logout"); await sleep(250); print("Connection to 0x1ocean.com closed.", "line mute"); await sleep(700); return `<span class="mute">…reconnected. you can't leave the ocean that easily.</span>`; }, { help: "log out" });

// sudo: guests are refused; root (or god mode) runs the rest as a command.
register("sudo", async (a, line) => {
  const rest = a.trim();
  if (!rest) return "usage: sudo &lt;command&gt;";
  if (/^please\b/.test(rest)) return "politeness noted. still no.";
  if (state.root || state.god) { await runCommand(rest); return null; }
  if (/^rm\s/.test(rest)) { print(`<span class="red">guest is not in the sudoers file.</span> fine. doing it without sudo.`); await runCommand(rest); return null; }
  return `<span class="red">guest is not in the sudoers file. This incident will be reported.</span>`;
}, { hidden: true });

// ---------- running ----------
async function runCommand(line) {
  const [word, ...rest] = line.trim().split(/\s+/);
  const c = REG.get(word.toLowerCase());
  if (!c) { print(`<span class="red">${esc(word)}: command not found</span>`); return; }
  const res = await c.fn(rest.join(" "), line.trim());
  if (res != null) print(res);
}
export function setUser() {
  document.querySelector(".ps1").innerHTML = `<b>${user()}@0x1ocean</b>:~${state.root ? "#" : "$"}`;
  document.body.classList.toggle("root", state.root);
  document.querySelector(".status .sess").textContent = state.root ? "[root]" : "[0x1ocean]";
}

let vimTries = 0;
async function inVim(q) {
  if (/^:(q|q!|wq|x|wq!)$/.test(q)) {
    state.vim = false; vimTries = 0;
    return `<span class="acc">you escaped vim.</span> put it on your CV.`;
  }
  vimTries++;
  if (vimTries > 3) return `<span class="red">E37: No write since last change (add ! to override)</span>  <span class="mute">hint: <b>:q!</b></span>`;
  return `<span class="red">E492: Not an editor command: ${esc(q)}</span>`;
}

const history = []; let hIdx = 0;
export const historyList = () => history.slice();
export async function run(line) {
  const q = line.trim();
  print(state.vim ? `<span class="mute">${esc(line)}</span>` : ps1(line));
  if (!q || state.busy) return;
  state.busy = true; follow = true; prompt.style.visibility = "hidden";
  history.push(q); hIdx = history.length;
  const word = q.split(/\s+/)[0].toLowerCase();
  try {
    if (state.vim) print(await inVim(q));
    else if (REG.has(word)) await runCommand(q);
    else await ghost(q);
  } finally {
    state.busy = false; prompt.style.visibility = "";
    print("&nbsp;"); scroll();
  }
}

input.addEventListener("input", () => { typed.textContent = input.value; });
input.addEventListener("keydown", e => {
  if (away()) return;
  if (e.key === "Enter") { const v = input.value; input.value = typed.textContent = ""; run(v); }
  else if (e.key === "ArrowUp" && history.length) { hIdx = Math.max(0, hIdx - 1); input.value = typed.textContent = history[hIdx]; e.preventDefault(); }
  else if (e.key === "ArrowDown") { hIdx = Math.min(history.length, hIdx + 1); input.value = typed.textContent = history[hIdx] || ""; e.preventDefault(); }
  else if (e.key === "Tab") {
    e.preventDefault();
    const hit = visible().filter(c => c.startsWith(input.value));
    if (input.value && hit.length === 1) input.value = typed.textContent = hit[0];
  } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
});
export function focusPane(id) {
  document.querySelectorAll(".pane").forEach(p => p.classList.toggle("focus", p.id === id));
  document.querySelectorAll(".wins span").forEach(s => s.classList.toggle("on", s.dataset.p === id));
}
export const focusInput = () => input.focus();
document.addEventListener("click", e => {
  if (away()) return;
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
  setUser();
  hello();
  if (!phone.matches) input.focus();
}
