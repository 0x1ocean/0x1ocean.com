// 0x1ocean.com — no build step: the browser loads these modules as they are.
import { $, store } from "./util.js";
import { boot } from "./boot.js";
import { startOcean } from "./ocean.js";
import { startAgents } from "./agents.js";
import { startShell } from "./shell.js";
import { armVirus } from "./virus.js";

function statusLine() {
  const clock = () => { $("clock").textContent = new Date().toTimeString().slice(0, 5); };
  clock(); setInterval(clock, 10000);
  const hits = (+store.get("hits") || 31336) + 1;
  store.set("hits", hits); $("hits").textContent = String(hits).padStart(7, "0");
  if (matchMedia("(pointer: coarse)").matches) $("hint").textContent = "tap the water";
}

async function start() {
  startOcean();
  await boot();
  statusLine();
  startAgents();
  startShell();
  armVirus();
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
