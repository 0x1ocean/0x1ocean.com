# 0x1ocean.com

Personal node of 0x1ocean: a clean terminal for the agent era.

No build step. The browser loads the ES modules as they are; pushing to `main` deploys on Vercel.

```
index.html       the markup: four tiles and a tmux-like status line
style.css        the look
llms.txt         the same site in plain text, for agents
404.html         a kernel panic for paths that don't exist
robots.txt       for crawlers (and curious humans)
vercel.json      response headers
js/
  content.js     ← edit here: links, projects, what the ghost knows, files for `cat`, agent tasks
  main.js        starts everything in order
  boot.js        the fake `curl | sh` installer (reads the visitor's device locally)
  ocean.js       the ASCII ocean on a canvas, with tonight's real moon phase
  shell.js       the ask pane: the command registry, the everyday commands, the ghost
  fun.js         hidden commands (not in `help` on purpose)
  ctf.js         capture the flag: four flags → root
  rmrf.js        `rm -rf /`: the site deletes itself and comes back from git
  hack.js        hacker typer over this site's own source
  konami.js      ↑↑↓↓←→←→BA: god mode
  tmux.js        Ctrl-b % / Ctrl-b " split a tile
  agents.js      the simulated `top`
  log.js         the `tail -f` pane
  virus.js       the Cascade (1987) prank: letters fall, then "just kidding"
  state.js       what the parts need to know about each other
  util.js        small helpers
```

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
(Modules don't load from `file://`.)

A command is one call from any module, imported in `main.js`:

```js
register(["name", "alias"], (args, line) => "html to print", { help: "shown in help" }); // or { hidden: true }
```

The CTF keeps only SHA-256 hashes of the flags in `ctf.js`. Change a flag → update its hash.
