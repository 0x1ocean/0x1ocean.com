// Commands that are not in `help`. Found by trying things, by `cat .bash_history`,
// or by asking the ghost.
import { $, sleep, esc, pick, reduced } from "./util.js";
import { state } from "./state.js";
import { register, print, cmdLink, historyList, focusPane, has, scroll, user, phone } from "./shell.js";
import { device, boot } from "./boot.js";
import { moonInfo } from "./ocean.js";
import { FORTUNES } from "./content.js";

const H = { hidden: true };
const red = s => `<span class="red">${s}</span>`;
const mute = s => `<span class="mute">${s}</span>`;
const t0 = performance.now();

// ---------- system ----------
register("pwd", () => state.root ? "/root" : "/home/guest", H);
register("cd", a => !a.trim() || a.trim() === "~" ? null : a.trim() === ".." ? "the ocean has no parent directory." : `cd: ${esc(a.trim())}: there is nowhere to go. you're already in the ocean.`, H);
register("id", () => state.root ? "uid=0(root) gid=0(root) groups=0(root),42(curious)" : "uid=1000(guest) gid=1000(humans) groups=1000(humans),42(curious)", H);
register("uname", a => /a/.test(a) ? "0x1ocean 7.3.6-ocean #1337 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (with agents)" : "0x1ocean", H);
register("hostname", () => "0x1ocean", H);
register("uptime", () => {
  const s = (performance.now() - t0) / 1000 | 0;
  return `${new Date().toTimeString().slice(0, 8)} up ${Math.floor(s / 60)} min ${s % 60} s,  1 user,  load average: 13.37, 4.20, 0.42`;
}, H);
register(["neofetch", "fastfetch"], () => {
  const logo = $("p-ocean").querySelector(".logo").textContent.split("\n");
  const info = [`<span class="acc">${user()}@0x1ocean</span>`, "-".repeat(16), ...device().map(([k, v]) => `<span class="acc">${k}</span>: ${esc(v)}`),
    `<span class="acc">shell</span>: /bin/ocean`, `<span class="acc">agents</span>: 3 working, 1 human`];
  if (phone.matches) return `<span class="strong">${esc(logo.join("\n"))}</span>\n\n${info.join("\n")}`; // no room side by side
  const w = Math.max(...logo.map(l => l.length));
  const rows = Math.max(logo.length, info.length);
  return Array.from({ length: rows }, (_, i) => `<span class="strong">${esc((logo[i] || "").padEnd(w))}</span>   ${info[i] || ""}`).join("\n");
}, H);
register("history", () => historyList().map((c, i) => `${String(i + 1).padStart(5)}  ${esc(c)}`).join("\n") || "(empty)", H);
register("which", a => !a.trim() ? "" : has(a.trim()) ? `/usr/bin/${esc(a.trim())}` : `${esc(a.trim())} not found`, H);
register("echo", a => esc(a.replace(/\$SHELL/g, "/bin/ocean").replace(/\$USER/g, user()).replace(/\$HOME/g, state.root ? "/root" : "/home/guest").replace(/\$PATH/g, "/usr/local/bin:/usr/bin:/ocean/deep")), H);
register(["ps"], () => [
  "  PID TTY      STAT   TIME COMMAND",
  "    1 ?        Ss     0:42 /sbin/ocean",
  " 1337 pts/0    R+     4:20 claude --dangerously-ship",
  " 1648 pts/1    R+     3:11 codex exec",
  " 1959 pts/2    S      1:01 gemini",
  " 2270 pts/3    S      0:07 ghost --offline",
  " 2581 ?        D      ∞    0x1ocean --deciding",
  " 4242 pts/4    S      0:00 coffee --strong",
  `31337 ?        Z      0:00 ${mute("[v1rus] &lt;defunct&gt;")}`,
].join("\n"), H);
register(["kill", "killall", "pkill"], a => a.includes("31337") ? "v1rus is already dead. or is it." : a.includes("2581") ? red("you can't kill the human. they have coffee.") : "kill: you can't kill an idea.", H);
register(["top", "htop", "btop"], () => {
  focusPane("p-agents");
  $("p-agents").scrollIntoView({ behavior: "smooth", block: "nearest" });
  return mute("→ top is already running, in the tile up there.");
}, H);
register(["reboot", "shutdown", "poweroff", "halt"], async () => {
  print(mute("Broadcast message from root@0x1ocean: the system is going down for reboot NOW!"));
  await sleep(600);
  await boot(true);
  return mute("…and we're back.");
}, H);
register("chmod", a => /777/.test(a) ? "permissions granted. to everyone. forever. hope you're happy." : "chmod: nothing here belongs to you.", H);
register(["ssh"], () => "you're already in. that's the whole point.", H);
register(["telnet"], async () => { print("Trying 127.0.0.1..."); await sleep(500); print("Connected to 0x1ocean.\nEscape character is '^]'."); await sleep(500); return mute("the 90s called. they want their protocol back."); }, H);

// ---------- network ----------
register("ping", async a => {
  const host = a.trim() || "0x1ocean.com";
  if (!/0x1ocean|localhost|127\.0\.0\.1/.test(host)) return `ping: ${esc(host)}: only the ocean answers here. try ${cmdLink("ping 0x1ocean.com")}`;
  print(`PING ${esc(host)}: 56 data bytes`);
  const times = [];
  for (let i = 0; i < 4; i++) {
    const s = performance.now();
    try { await fetch(`/llms.txt?ping=${Date.now()}`, { cache: "no-store", method: "HEAD" }); } catch {}
    const ms = performance.now() - s; times.push(ms);
    print(`64 bytes from ${esc(host)}: icmp_seq=${i} ttl=64 time=${ms.toFixed(1)} ms`);
    await sleep(500);
  }
  const avg = times.reduce((a, b) => a + b) / times.length;
  return `--- ${esc(host)} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss\nround-trip avg = ${avg.toFixed(1)} ms ${mute("(real. from your browser to the server.)")}`;
}, H);
register(["curl", "wget"], a => /0x1ocean/.test(a) ? `you're looking at it. ${mute("try curl -I from a real terminal, though.")}` : "curl: the ocean has no outbound internet.", H);

// ---------- editors ----------
register(["vim", "vi", "nvim"], () => {
  state.vim = true;
  return ["~", "~", "~                 VIM - Vi IMproved", "~", "~          you are now in vim. good luck.", "~", "~"].map(l => mute(esc(l))).join("\n");
}, H);
register("emacs", () => "emacs: a great operating system, lacking only a decent editor. try vim.", H);
register("nano", () => "nano: respectable. calm. boring. we don't do that here.", H);
register("code", () => "this site was written in a terminal. by agents. supervised by a human. in a terminal.", H);

// ---------- dev culture ----------
register("git", a => {
  const sub = a.trim().split(/\s+/)[0];
  if (/push/.test(a) && /force|-f\b/.test(a)) return red("! [rejected] main -> main (force-push denied: not on my main)");
  if (sub === "status") return "On branch main\nnothing to commit, working tree clean " + mute("(for once)");
  if (sub === "blame") return "every line: 0x1ocean " + mute("(and the agents. mostly the agents.)");
  if (sub === "log") return [
    "<span class=\"warn\">commit 0f4c1cb</span>  split the page into modules",
    "<span class=\"warn\">commit 1829be2</span>  boot: a fake curl | sh installer",
    "<span class=\"warn\">commit bd8c0ab</span>  clean terminal look; Cascade virus prank",
    "<span class=\"warn\">commit 0000001</span>  initial commit " + mute("(it was all downhill from here)"),
  ].join("\n");
  if (sub === "commit") return "[main 1337c0d] wip " + mute("(a classic)");
  return "usage: git [status | log | blame | commit | push --force]";
}, H);
register(["npm", "pnpm", "yarn", "bun"], async a => {
  if (!/install|\bi\b|add/.test(a)) return "usage: npm install";
  const l = print("");
  for (let i = 0; i <= 20; i++) { l.textContent = `[${"#".repeat(i)}${" ".repeat(20 - i)}] resolving the universe`; await sleep(reduced ? 0 : 60); }
  return `added 1,337 packages in 42s\n${red("31 vulnerabilities (11 high, 20 critical)")}\n${mute("node_modules is now 48.3 GB. the virus will take care of it.")}`;
}, H);
register("pacman", () => "I use Arch, btw.", H);
register(["apt", "apt-get"], () => "apt: this is an Arch box. " + mute("(btw)"), H);
register("brew", () => "brew: this isn't a Mac. it's an ocean.", H);
register("docker", () => "it works on my machine. so we ship the machine.", H);
register(["kubectl", "k8s"], () => "you don't need kubernetes. you need a nap.", H);
register("make", a => {
  const t = a.trim();
  if (t === "love") return "not war.";
  if (/sandwich/.test(t)) return state.root ? "okay." : "what? make it yourself.";
  if (t === "coffee") return "make: *** No rule to make target 'coffee'. Stop. " + mute("(brew it)");
  return `make: *** No rule to make target '${esc(t || "all")}'. Stop.`;
}, H);
register(["coffee", "brew-coffee"], () => "418 I'm a teapot.", H);
register(["claude", "codex", "gemini"], (a, line) => { focusPane("p-agents"); return `${esc(line.split(/\s+/)[0])} is busy. see ${cmdLink("top")}.`; }, H);

// ---------- toys ----------
register("fortune", () => pick(FORTUNES), H);
register("cowsay", a => {
  const t = a.trim() || "moo?";
  const bar = "-".repeat(t.length + 2);
  return mute("cowsay: cow not found. using ghost.") + "\n" + esc([
    ` ${"_".repeat(t.length + 2)}`, `< ${t} >`, ` ${bar}`,
    "      \\   .-.", "       \\ (o o)", "         | O \\", "          \\   \\", "           `~~~'",
  ].join("\n"));
}, H);
register("sl", async () => {
  const train = [
    "      ====        ________                ___________ ",
    "  _D _|  |_______/        \\__I_I_____===__|_________| ",
    "   |(_)---  |   H\\________/ |   |        =|___ ___|   ",
    "   /     |  |   H  |  |     |   |         ||_| |_||   ",
    "  |      |  |   H  |__--------------------| [___] |   ",
    "  | ________|___H__/__|_____/[][]~\\_______|       |   ",
    "  |/ |   |-----------I_____I [][] []  D   |=======|__ ",
    "__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ ",
    " |/-=|___|=    ||    ||    ||    |_____/~\\___/        ",
    "  \\_/      \\O=====O=====O=====O_/      \\_/            ",
  ];
  const el = print("", "line");
  el.style.whiteSpace = "pre"; el.style.overflow = "hidden";
  const width = Math.floor(el.clientWidth / 8.4) || 80;
  for (let x = width; x > -train[0].length; x -= 3) {
    el.textContent = train.map(l => (x > 0 ? " ".repeat(x) + l : l.slice(-x))).join("\n");
    scroll();
    await sleep(reduced ? 0 : 30);
  }
  el.remove();
  return mute("you meant ls. everyone means ls.");
}, H);
register("yes", async a => {
  const word = esc(a.trim() || "y");
  const el = print("");
  for (let i = 0; i < 12; i++) { el.innerHTML += (word + "\n").repeat(15); scroll(); await sleep(reduced ? 0 : 40); }
  return "^C";
}, H);
register(["matrix", "cmatrix"], () => "wake up, neo… wrong movie. try " + cmdLink("hack") + ".", H);
register(["weather", "forecast"], () => "the ocean: wet. 100% chance of waves. type " + cmdLink("storm") + " to make it worse.", H);
register("moon", () => {
  const m = moonInfo();
  return `${m.name} · ${m.lit}% lit · ${m.toFull === 0 ? "full tonight" : `full in ${m.toFull} days`}\n${mute("the moon over the ocean is drawn in this phase. it's the real one.")}`;
}, { help: "tonight's moon" });
register("xyzzy", () => "Nothing happens.", H);
register("plugh", () => "A hollow voice says \"Fool.\"", H);
register("42", () => "yes. but what was the question?", H);
register(["man", "info"], a => a.trim() ? `No manual entry for ${esc(a.trim())}. ${mute("this is a terminal. try things.")}` : "What manual page do you want?", H);
register(["please"], () => "politeness detected. +1 karma.", H);
register(["exit()", "quit", ":q", ":q!", ":wq"], () => "you're not in vim. yet. " + mute("(try vim)"), H);

