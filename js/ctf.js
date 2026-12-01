// A small capture-the-flag. Four flags are hidden around the site; only their
// SHA-256 hashes live here, so reading this file won't hand them over.
//   1. the page source        2. the devtools console
//   3. an HTTP response header 4. robots.txt
// All four make the visitor root.
import { store, esc } from "./util.js";
import { state } from "./state.js";
import { logLine } from "./log.js";
import { register, print, cmdLink, setUser } from "./shell.js";
import { ME } from "./content.js";

const FLAGS = [
  { name: "source",  hash: "4ea00c3239fd336646d0bb339396c672396ae20fba65f4e6394fa5732534206b", hint: "every page has a source. read it." },
  { name: "console", hash: "f4dd10c2aa7c02ab8c43a43a9d6d102a75012df561a03617b0f95eaa9bd741c6", hint: "real hackers open the hood. (F12)" },
  { name: "headers", hash: "8b1e49de05f8aa5667cb478ec5fe1bad31b94e1d474031d3a0a892536a0720b0", hint: "the server says more than the page. listen to its headers. (curl -I)" },
  { name: "robots",  hash: "b5408cd04e5b1870612e9159c1b7cb44ad8e5b9f9594b9ba67b28ade31ca8cb4", hint: "robots know where not to look." },
];
const got = new Set(JSON.parse(store.get("ctf") || "[]"));
const save = () => store.set("ctf", JSON.stringify([...got]));

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function board() {
  return FLAGS.map((f, i) => got.has(f.name)
    ? `  <span class="acc">[x]</span> ${i + 1}. ${f.name}`
    : `  [ ] ${i + 1}. ${f.name.padEnd(8)} <span class="mute">${esc(f.hint)}</span>`).join("\n");
}

function becomeRoot(announce) {
  state.root = true;
  setUser();
  if (!announce) return;
  logLine(`<span class="red">privilege escalation:</span> a visitor is now root`);
  const x = ME.links.find(([n]) => n === "x");
  print([
    `<span class="inv"> ROOT </span>  all four flags. you're root now.`,
    "",
    "the prompt is red, sudo works, and .secrets opens up.",
    x ? `tell me you did it: <a href="${x[1]}" target="_blank" rel="noopener">${esc(x[1].replace(/^https?:\/\//, ""))}</a> — say "deep water".` : "",
  ].join("\n"));
}

register(["ctf", "flags"], () => `capture the flag — ${got.size}/${FLAGS.length}\n${board()}\n\n<span class="mute">found one? </span>${cmdLink("submit")} flag{...}`, { help: "capture the flag" });
register(["submit", "flag"], async a => {
  const f = a.trim();
  if (!f) return "usage: submit flag{...}";
  const h = await sha256(f);
  const hit = FLAGS.find(x => x.hash === h);
  if (!hit) return `<span class="red">wrong flag.</span> <span class="mute">flags look like flag{...}</span>`;
  if (got.has(hit.name)) return `already have that one. ${got.size}/${FLAGS.length}`;
  got.add(hit.name); save();
  logLine(`<span class="acc">flag</span> captured: ${hit.name}`);
  print(`<span class="acc">✓ flag ${hit.name} captured.</span> ${got.size}/${FLAGS.length}`);
  if (got.size === FLAGS.length) becomeRoot(true);
  return null;
}, { hidden: true });

export function startCtf() {
  if (got.size === FLAGS.length) becomeRoot(false);
}
