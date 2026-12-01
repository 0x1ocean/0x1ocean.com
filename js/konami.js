// ↑ ↑ ↓ ↓ ← → ← → B A: god mode. Again to turn it off.
import { state } from "./state.js";
import { logLine } from "./log.js";
import { setStorm } from "./ocean.js";
import { register } from "./shell.js";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let at = 0;

function toggle() {
  state.god = !state.god;
  document.body.classList.toggle("god", state.god);
  setStorm(state.god ? 2.4 : 1);
  logLine(state.god
    ? `<span class="warn">GOD MODE</span> on. agents ×10, sudo works, the sea is angry.`
    : `<span class="mute">god mode off. back to mortal speed.</span>`);
}

addEventListener("keydown", e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  at = k === CODE[at] ? at + 1 : k === CODE[0] ? 1 : 0;
  if (at === CODE.length) { at = 0; toggle(); }
});

// No arrows on a phone: the code can be typed out too.
register(["konami", "↑↑↓↓←→←→ba", "uuddlrlrba"], (a, line) => {
  if (line.toLowerCase() === "konami") return "you know the code. use the arrow keys.";
  toggle(); return state.god ? "god mode: on." : "god mode: off.";
}, { hidden: true });
