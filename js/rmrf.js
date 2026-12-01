// rm -rf /: the site deletes itself, panics, and comes back from git.
import { sleep, esc, reduced } from "./util.js";
import { state } from "./state.js";
import { logLine } from "./log.js";
import { register, print } from "./shell.js";

const FILES = [
  "/usr/bin/ocean", "/usr/lib/libwaves.so.4", "/usr/share/moon/phase.dat", "/etc/agents.conf", "/var/log/ocean",
  "/home/guest/.bash_history", "/opt/ghost/brain.bin", "/srv/www/0x1ocean.com/index.html", "/srv/www/0x1ocean.com/style.css",
  "/srv/www/0x1ocean.com/js/shell.js", "/lib/modules/7.3.6-ocean/kernel/coffee.ko", "/boot/vmlinuz-ocean",
  "/root/.secrets", "/dev/null (somehow)", "/proc/self/will_to_live",
];

const panic = () => {
  const ts = n => `[  31.33${String(7000 + n).slice(-4)}]`;
  return [
    `${ts(1)} Kernel panic - not syncing: Attempted to kill the ocean! exitcode=0x0000dead`,
    `${ts(2)} CPU: 0 PID: 1 Comm: rm Not tainted 7.3.6-ocean #1337`,
    `${ts(3)} Hardware name: 0x1ocean/the internet, BIOS 4.51PG 1994`,
    `${ts(4)} Call Trace:`,
    `${ts(5)}  &lt;TASK&gt;`,
    `${ts(6)}  dump_stack_lvl+0x1337/0x31337`,
    `${ts(7)}  panic+0x42/0x0x1`,
    `${ts(8)}  do_exit.cold+0xdead/0xbeef`,
    `${ts(9)}  rm_rf_slash+0xcafe/0xbabe`,
    `${ts(10)}  guest_was_curious+0x1/0x1`,
    `${ts(11)}  &lt;/TASK&gt;`,
    `${ts(12)} Kernel Offset: disabled`,
    `${ts(13)} ---[ end Kernel panic - not syncing: Attempted to kill the ocean! ]---`,
  ].join("\n");
};

async function wipe() {
  state.takeover = true;
  document.querySelector("#cmd").blur();
  logLine(`<span class="red">rm -rf / started by a visitor</span>`);
  for (const f of FILES) { print(`removed '${esc(f)}'`, "line mute"); await sleep(reduced ? 0 : 70); }
  // tiles go one by one, the shell last
  for (const id of ["p-log", "p-agents", "p-ocean", "p-ask"]) {
    document.getElementById(id).classList.add("gone");
    await sleep(reduced ? 0 : 450);
  }
  document.querySelector(".status").classList.add("gone");
  await sleep(500);

  const scr = document.createElement("div");
  scr.id = "panic";
  scr.innerHTML = `<pre>${panic()}</pre><pre class="reboot"></pre>`;
  document.body.appendChild(scr);
  await sleep(reduced ? 600 : 2600);
  const rb = scr.querySelector(".reboot");
  for (const n of [3, 2, 1]) { rb.textContent = `\nrebooting in ${n}...`; await sleep(reduced ? 100 : 700); }
  rb.textContent = "\nrestoring from git (origin/main) ... ";
  await sleep(reduced ? 100 : 900);
  rb.textContent += "done.";
  await sleep(reduced ? 100 : 600);

  scr.remove();
  document.querySelectorAll(".gone").forEach(e => e.classList.remove("gone"));
  state.takeover = false;
  logLine(`<span class="acc">restored from git.</span> <span class="mute">the ocean survives.</span>`);
  return `<span class="acc">the ocean is back.</span> please don't do that again. <span class="mute">(it's in git. everything is in git.)</span>`;
}

register(["rm", "del"], async a => {
  const t = a.trim();
  if (!t) return "rm: missing operand";
  const recursive = /(^|\s)-\w*r/i.test(t) || /--recursive/.test(t);
  const target = t.split(/\s+/).filter(x => !x.startsWith("-")).pop();
  if (recursive && ["/", "/*", "*", "~", "/home", "--no-preserve-root"].includes(target ?? "")) return wipe();
  return `<span class="red">rm: cannot remove '${esc(target || t)}': nice try.</span>`;
}, { hidden: true });
