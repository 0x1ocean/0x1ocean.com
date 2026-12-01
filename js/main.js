// 0x1ocean.com — no build step: the browser loads these modules as they are.
import { $, store } from "./util.js";
import { boot } from "./boot.js";
import { startOcean } from "./ocean.js";
import { startAgents } from "./agents.js";
import { startShell } from "./shell.js";
import { armVirus } from "./virus.js";
import { startCtf } from "./ctf.js";
// These only register commands and keys:
import "./fun.js";
import "./rmrf.js";
import "./hack.js";
import "./konami.js";
import "./tmux.js";

function statusLine() {
  const clock = () => { $("clock").textContent = new Date().toTimeString().slice(0, 5); };
  clock(); setInterval(clock, 10000);
  const hits = (+store.get("hits") || 31336) + 1;
  store.set("hits", hits); $("hits").textContent = String(hits).padStart(7, "0");
  if (matchMedia("(pointer: coarse)").matches) $("hint").textContent = "tap the water";
}

// For whoever opens devtools. (CTF flag 2 of 4 lives here.)
function hello() {
  const logo = document.querySelector(".logo").textContent;
  console.log(`%c${logo}`, "color:#00ff5f;font:700 12px/1.1 monospace");
  console.log("%cyou opened devtools. you're one of us.", "color:#fff;background:#000;font:700 14px monospace;padding:4px 8px");
  console.log("%cflag{you_opened_the_hood}", "color:#000;background:#00ff5f;font:700 13px monospace;padding:2px 6px");
  console.log("%csubmit it in the shell: submit flag{...}  ·  three more are hidden. type `ctf`.", "color:#7c7c7c;font:12px monospace");
}

async function start() {
  startOcean();
  await boot();
  statusLine();
  startAgents();
  startShell();
  startCtf();
  armVirus();
  hello();
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
