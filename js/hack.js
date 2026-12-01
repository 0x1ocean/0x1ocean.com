// hack: any key "types" this site's own source, fast. Enough keys: ACCESS GRANTED.
import { sleep } from "./util.js";
import { state } from "./state.js";
import { logLine } from "./log.js";
import { register } from "./shell.js";

const FILES = ["virus.js", "rmrf.js", "ocean.js", "shell.js", "ctf.js", "agents.js", "boot.js"];
const GOAL = 70; // key presses to get in

async function source() {
  const parts = await Promise.all(FILES.map(f => fetch(`/js/${f}`).then(r => r.ok ? r.text() : "").catch(() => "")));
  return parts.join("\n\n") || "// the source is classified.\n".repeat(50);
}

async function hack() {
  state.takeover = true;
  document.querySelector("#cmd").blur();
  const code = await source();
  const el = document.createElement("div");
  el.id = "hack";
  el.innerHTML = `<div class="bar">hack — ~/0x1ocean/js — <span class="mute">mash any key · Esc to quit</span><span class="prog"></span></div><pre class="code"></pre>`;
  document.body.appendChild(el);
  const pre = el.querySelector(".code"), prog = el.querySelector(".prog");
  let pos = 0, presses = 0, granted = false;

  await new Promise(done => {
    const finish = () => { removeEventListener("keydown", onKey, true); el.removeEventListener("pointerdown", onTap); done(); };
    const step = () => {
      if (granted) return;
      pos = Math.min(code.length, pos + 3 + (Math.random() * 6 | 0));
      pre.textContent = code.slice(Math.max(0, pos - 4000), pos);
      pre.scrollTop = pre.scrollHeight;
      presses++;
      prog.textContent = `  ${"█".repeat(Math.min(20, presses * 20 / GOAL | 0)).padEnd(20, "░")}`;
      if (presses >= GOAL) grant();
    };
    const grant = async () => {
      granted = true;
      const box = document.createElement("div");
      box.className = "granted";
      box.textContent = "ACCESS GRANTED";
      el.appendChild(box);
      logLine(`<span class="acc">access granted</span> <span class="mute">to a visitor who mashed ${presses} keys</span>`);
      await sleep(1800);
      box.innerHTML = `ACCESS GRANTED<small>you typed this site's real source. now you know how the virus works.\npress any key</small>`;
      setTimeout(() => { granted = "done"; }, 300);
    };
    const onKey = e => {
      e.preventDefault(); e.stopPropagation();
      if (e.key === "Escape" || granted === "done") return finish();
      if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) step();
    };
    const onTap = () => { if (granted === "done") finish(); else step(); };
    addEventListener("keydown", onKey, true);
    el.addEventListener("pointerdown", onTap);
  });
  el.remove();
  state.takeover = false;
  return granted ? `<span class="acc">you're in.</span> <span class="mute">(you were always in. it's a website.)</span>` : "hack aborted. the mainframe lives another day.";
}

register(["hack", "hackertyper"], hack, { hidden: true });
