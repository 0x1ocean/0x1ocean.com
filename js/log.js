// The tail -f pane.
import { $ } from "./util.js";

export function logLine(html) {
  const d = document.createElement("div");
  d.innerHTML = `<span class="mute">${new Date().toTimeString().slice(0, 8)}</span> ${html}`;
  const log = $("log");
  log.appendChild(d);
  while (log.children.length > 40) log.firstChild.remove();
}
