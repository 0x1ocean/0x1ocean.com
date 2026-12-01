import { $, sleep, esc, rnd, reduced } from "./util.js";

// ================= boot: curl | sh =================
// Reads the visitor's own device from their browser to show it back to them.
// Nothing leaves the page; nothing is installed.
export function device() {
  const ua = navigator.userAgent, uad = navigator.userAgentData;
  const os = uad?.platform || (/Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "something exotic");
  const b = (uad?.brands || []).find(x => !/Not.?A.?Brand|Chromium/i.test(x.brand));
  const browser = b ? `${b.brand} ${b.version}` :
    (ua.match(/(Firefox|Edg|OPR|Chrome|Version)\/(\d+)/) || []).slice(1).join(" ").replace(/^Version/, "Safari").replace(/^Edg/, "Edge").replace(/^OPR/, "Opera") || "a browser";
  const dpr = devicePixelRatio || 1;
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  return [
    ["os", `${os}${uad?.mobile || /Mobi/.test(ua) ? " (phone)" : ""}`],
    ["browser", browser],
    ["cpu", navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} cores` : "a few hamsters"],
    ["memory", navigator.deviceMemory ? `≥ ${navigator.deviceMemory} GB` : "enough, probably"],
    ["screen", `${Math.round(window.screen.width * dpr)}×${Math.round(window.screen.height * dpr)}${dpr > 1 ? ` @${+dpr.toFixed(2)}x` : ""}`],
    ["locale", [navigator.language, tz].filter(Boolean).join(" · ")],
  ];
}

// force: `reboot` plays it again, even if this tab saw it.
export async function boot(force = false) {
  let el = $("boot");
  if (!el) { el = document.createElement("div"); el.id = "boot"; document.body.appendChild(el); }
  let seen = false;
  try { seen = sessionStorage.getItem("booted"); sessionStorage.setItem("booted", 1); } catch {}
  if (!force && (seen || reduced)) { el.remove(); return; }
  let skip = false;
  const stop = () => { skip = true; };
  addEventListener("keydown", stop, { once: true });
  addEventListener("pointerdown", stop, { once: true });
  const nap = ms => skip ? 0 : sleep(ms);
  const put = (html, cls = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; el.appendChild(d); el.scrollTop = el.scrollHeight; return d; };
  const type = async (t, cls = "", speed = 24) => {
    const d = put("", cls);
    for (const ch of t) { if (skip) { d.textContent = t; return d; } d.textContent += ch; await sleep(speed); }
    return d;
  };
  const t0 = performance.now();
  const narrow = innerWidth < 560, BAR = narrow ? 11 : 26, NAME = narrow ? 13 : 14;

  await type("$ curl -fsSL https://0x1ocean.com/install.sh | sh", "strong", 26);
  await nap(300);
  put(`<span class="acc">0x1ocean installer</span> <span class="mute">v2026.12 — the ocean, now on your device</span>`);
  put("&nbsp;");

  put(`<span class="acc">→</span> detecting your device`);
  for (const [k, v] of device()) { put(`  <span class="mute">${k.padEnd(9)}</span>${esc(v)}`); await nap(70); }
  put("&nbsp;");

  put(`<span class="acc">→</span> resolving dependencies`);
  await nap(250);
  put(`  curiosity@∞  coffee@^4.0.0  agents@latest  taste@1.0.0 <span class="mute">(human-only)</span>`);
  put("&nbsp;");

  const pkgs = [
    ["ocean-core", "2.4 MB"], ["ghost-agent", "640 KB"], ["ascii-moon", "12 KB"], ["agents-top", "88 KB"],
    ["good-taste", null, `<span class="warn">can't be downloaded. comes with time.</span>`],
    ["node_modules", null, `<span class="mute">skipped. you're welcome.</span>`],
    ["v1rus", "1.3 KB", null, `<span class="mute">(definitely nothing)</span>`],
  ];
  put(`<span class="acc">→</span> downloading ${pkgs.length} packages`);
  for (const [name, size, note, tail = ""] of pkgs) {
    const head = `  ${esc(name.padEnd(NAME))}`;
    if (!size) { put(`${head}${note}`); await nap(160); continue; }
    const d = put("");
    const speed = (rnd(8, 60)).toFixed(1);
    for (let q = 0; ; q = skip ? 100 : Math.min(100, q + Math.ceil(rnd(6, 22)))) {
      const n = Math.round(q / 100 * BAR);
      d.innerHTML = `${head}${"█".repeat(n)}<span class="mute">${"░".repeat(BAR - n)}</span> ${String(q).padStart(3)}% <span class="mute">${size}${narrow ? "" : ` · ${speed} MB/s`}</span> ${q === 100 ? tail : ""}`;
      if (q === 100) break;
      await nap(28);
    }
  }
  put("&nbsp;");

  put(`<span class="acc">→</span> installing into ~/.0x1ocean`);
  for (const [what, res] of [["linking agents", "done"], ["writing 31,337 files", "done"], ["requesting sudo", `<span class="red">denied</span>. installing anyway.`]]) {
    const d = put(`  ${what} `);
    for (let i = 0; i < 10 && !skip; i++) { d.innerHTML += "."; await sleep(30); }
    d.innerHTML += ` ${res}`;
    await nap(120);
  }
  put("&nbsp;");
  put(`<span class="acc">✓ installed 0x1ocean in ${((performance.now() - t0) / 1000).toFixed(1)}s</span>`);
  put(`<span class="mute">  (it's a website. nothing was installed. probably.)</span>`);
  await nap(900);
  el.remove();
}
