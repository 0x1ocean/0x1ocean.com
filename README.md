# 0x1ocean.com

Personal node of 0x1ocean: a clean terminal for the agent era.

No build step. The browser loads the ES modules as they are; pushing to `main` deploys on Vercel.

```
index.html       the markup: four tiles and a tmux-like status line
style.css        the look
llms.txt         the same site in plain text, for agents
js/
  content.js     ← edit here: links, projects, what the ghost knows, files for `cat`, agent tasks
  main.js        starts everything in order
  boot.js        the fake `curl | sh` installer (reads the visitor's device locally)
  ocean.js       the ASCII ocean on a canvas
  shell.js       the ask pane: commands + the ghost
  agents.js      the simulated `top`
  log.js         the `tail -f` pane
  virus.js       the Cascade (1987) prank: letters fall, then "just kidding"
  state.js       what the parts need to know about each other
  util.js        small helpers
```

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
(Modules don't load from `file://`.)
