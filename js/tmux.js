// Ctrl-b % / Ctrl-b " split the focused tile, like tmux. Ctrl-b x closes the split.
// One split per tile — it's a website.
import { pick } from "./util.js";
import { logLine } from "./log.js";
import { register, phone } from "./shell.js";
import { away } from "./state.js";

const PROGRAMS = {
  hexdump(el) {
    let off = 0;
    return () => {
      const line = Array.from({ length: 16 }, () => (Math.random() * 256 | 0).toString(16).padStart(2, "0"));
      el.textContent += `${(off += 16).toString(16).padStart(8, "0")}  ${line.slice(0, 8).join(" ")}  ${line.slice(8).join(" ")}\n`;
      if (el.textContent.length > 6000) el.textContent = el.textContent.slice(-4000);
      el.scrollTop = el.scrollHeight;
    };
  },
  clock(el) {
    // 3×5 digits, drawn in blocks
    const D = [
      ["███", "█ █", "█ █", "█ █", "███"], ["  █", "  █", "  █", "  █", "  █"], ["███", "  █", "███", "█  ", "███"],
      ["███", "  █", "███", "  █", "███"], ["█ █", "█ █", "███", "  █", "  █"], ["███", "█  ", "███", "  █", "███"],
      ["███", "█  ", "███", "█ █", "███"], ["███", "  █", "  █", "  █", "  █"], ["███", "█ █", "███", "█ █", "███"],
      ["███", "█ █", "███", "  █", "███"],
    ];
    return () => {
      const t = new Date().toTimeString().slice(0, 8).split("");
      el.textContent = "\n" + [0, 1, 2, 3, 4].map(r => "  " + t.map(c => c === ":" ? (r === 1 || r === 3 ? "█" : " ") : D[+c][r]).join(" ")).join("\n");
    };
  },
  yes(el) {
    return () => { el.textContent += "ship it\n"; if (el.textContent.length > 3000) el.textContent = el.textContent.slice(-2000); el.scrollTop = el.scrollHeight; };
  },
};

function focused() { return document.querySelector(".pane.focus") || document.getElementById("p-ask"); }

function split(dir) {
  if (phone.matches) return "tmux: this screen is too small to split. it's a phone.";
  const pane = focused();
  if (pane.classList.contains("split-v") || pane.classList.contains("split-h")) return "tmux: one split per tile. it's a website, not a WM.";
  const a = document.createElement("div"); a.className = "split-a";
  [...pane.children].filter(c => !c.classList.contains("ttl")).forEach(c => a.appendChild(c));
  const b = document.createElement("div"); b.className = "split-b";
  const name = pick(Object.keys(PROGRAMS));
  b.innerHTML = `<span class="ttl">${name}</span><pre></pre>`;
  pane.append(a, b);
  pane.classList.add(dir === "v" ? "split-v" : "split-h");
  const tick = PROGRAMS[name](b.querySelector("pre"));
  tick(); b.timer = setInterval(tick, name === "clock" ? 1000 : 120);
  logLine(`<span class="strong">tmux</span> split ${pane.id.slice(2)} ${dir === "v" ? "left|right" : "top/bottom"}: ${name}`);
  return null;
}

function unsplit() {
  const pane = focused();
  const a = pane.querySelector(":scope > .split-a"), b = pane.querySelector(":scope > .split-b");
  if (!a) return "tmux: nothing to close.";
  clearInterval(b.timer); b.remove();
  [...a.children].forEach(c => pane.appendChild(c)); a.remove();
  pane.classList.remove("split-v", "split-h");
  return null;
}

let prefix = 0;
addEventListener("keydown", e => {
  if (away()) return;
  if (e.ctrlKey && e.key.toLowerCase() === "b") { e.preventDefault(); prefix = Date.now(); return; }
  if (!prefix || Date.now() - prefix > 2000) return;
  const act = { "%": () => split("v"), '"': () => split("h"), x: unsplit }[e.key];
  if (!act) return;
  e.preventDefault(); prefix = 0;
  const msg = act();
  if (msg) logLine(`<span class="mute">${msg}</span>`);
}, true);

register(["split", "vsplit"], (a, line) => split(line.startsWith("vsplit") ? "h" : "v"), { hidden: true });
register(["unsplit"], unsplit, { hidden: true });
register("tmux", () => "prefix is Ctrl-b.  % split left|right   \" split top/bottom   x close.  (focus a tile first.)", { hidden: true });
