// Everything here is meant to be edited by hand.
import { state } from "./state.js";

export const ME = {
  handle: "0x1ocean",
  links: [["x", "https://x.com/romaocean"], ["github", "https://github.com/0x1ocean"], ["banda", "https://banda.so"]],
  projects: [
    ["banda", "https://banda.so", "tiling workspace for working with AI agents"],
    ["0x1oceanlabs", "https://github.com/0x1oceanlabs", "the lab: everything else lives here"],
  ],
};
export const VIRUS_AFTER_MS = 45000; // the prank fires once per visitor, after this long on the page

// What the ghost knows: keywords (en + ru) → a tool line and an answer.
export const KB = [
  { k: ["who", "whoami", "about", "yourself", "кто", "о себе", "ты кто"], tool: "cat ~/whoami.md",
    en: "0x1ocean is a coder. Builds tools for a world where people and AI agents share the same desk. Likes UNIX, small sharp tools, tiling windows and shipping something every couple of days.",
    ru: "0x1ocean — кодер. Делает инструменты для мира, где люди и ИИ-агенты работают за одним столом. Любит UNIX, маленькие острые инструменты, тайлинг и выпускать что-то каждые пару дней." },
  { k: ["banda", "project", "build", "working on", "проект", "делаешь", "банда", "работаешь"], tool: "open https://banda.so",
    en: "Right now: Banda — a tiling workspace for working with AI agents. Your agents run in Threads, their terminals, browsers and diffs tile next to them, and you see who's working, who's stuck and who's asking. → banda.so",
    ru: "Сейчас — Banda: тайлинговое рабочее место для работы с ИИ-агентами. Агенты работают в тредах, их терминалы, браузеры и диффы лежат плиткой рядом, и видно, кто работает, кто застрял и кто спрашивает. → banda.so" },
  { k: ["contact", "reach", "hire", "email", "talk", "twitter", " x ", "связ", "написать", "контакт", "найти"], tool: "cat ~/contact",
    en: "Best way: DM on X → x.com/romaocean. Code lives on GitHub → github.com/0x1ocean.",
    ru: "Лучше всего — написать в X → x.com/romaocean. Код — на GitHub → github.com/0x1ocean." },
  { k: ["ai", "agent", "llm", "future", "ии", "агент", "будущ", "нейросет"], tool: "grep -r 'agents' ~/beliefs",
    en: "Agents do more and more of the typing. The human part is taste: deciding what's worth building and saying 'no' often. Tools should show what agents do, not babysit them.",
    ru: "Агенты всё больше печатают сами. Человеческая часть — вкус: решать, что стоит строить, и часто говорить «нет». Инструменты должны показывать, что делают агенты, а не нянчить их." },
  { k: ["stack", "tech", "language", "rust", "typescript", "tools", "стек", "язык", "технолог"], tool: "ls ~/.config",
    en: "Rust for the engine, TypeScript for the window, Electron where it helps, a tiling WM, too many terminals, and a team of agents.",
    ru: "Rust для движка, TypeScript для окна, Electron где помогает, тайлинговый WM, слишком много терминалов и команда агентов." },
  { k: ["are you", "real", "human", "model", "gpt", "claude", "ты ии", "ты бот", "настоящ", "модель"], tool: "uname -a",
    en: "I'm a ghost: a few hundred lines of JavaScript dressed up as an agent. No model, no server, no tokens burned. For a real conversation, ask the human.",
    ru: "Я призрак: пара сотен строк JavaScript, одетые как агент. Ни модели, ни сервера, ни сожжённых токенов. Для настоящего разговора — к человеку." },
  { k: ["virus", "malware", "infected", "вирус", "заражен"], tool: "ps aux | grep -i virus",
    en: "Virus? On this page? Never. Definitely don't type `virus`.",
    ru: "Вирус? На этой странице? Никогда. Только не вводи `virus`." },
  { k: ["hello", "hi", "hey", "yo", "привет", "здравств", "хай", "салют"], tool: null,
    en: "Hey. Welcome to the node. Ask about the work, Banda, or how to reach 0x1ocean.",
    ru: "Привет. Добро пожаловать на узел. Спроси про работу, Banda или как связаться с 0x1ocean." },
  { k: ["hack", "password", "secret", "root", "взлом", "пароль", "секрет"], tool: "sudo cat /etc/shadow",
    en: "ACCESS DENIED. ...just kidding. If you want to feel like a hacker, type `hack`. If you want to be one, type `ctf`.",
    ru: "ДОСТУП ЗАПРЕЩЁН. ...шучу. Хочешь почувствовать себя хакером — набери `hack`. Хочешь им быть — `ctf`." },
  { k: ["ctf", "flag", "capture", "флаг"], tool: "cat ~/.ctf",
    en: "There are four flags hidden on this site. Type `ctf` to see which ones you have. Solve them all and you become root.",
    ru: "На сайте спрятаны четыре флага. Набери `ctf`, чтобы увидеть, какие уже есть. Соберёшь все — станешь root." },
  { k: ["hidden", "secret command", "commands", "easter", "пасхал", "скрыт", "команд"], tool: "cat ~/.bash_history",
    en: "Not every command is in `help`. Read the shell history of the last person here: `cat .bash_history`.",
    ru: "Не все команды есть в `help`. Почитай историю шелла прошлого гостя: `cat .bash_history`." },
  { k: ["tmux", "split", "pane", "tile", "сплит", "панел"], tool: "tmux list-keys",
    en: "This is a tiling node. Focus a tile and press Ctrl-b then % or \" to split it. Ctrl-b x closes the split.",
    ru: "Это тайлинговый узел. Выбери плитку и нажми Ctrl-b, потом % или \" — она поделится. Ctrl-b x закрывает." },
  { k: ["vim", "emacs", "editor", "редактор"], tool: "which vim",
    en: "There is a `vim` here. Getting in is easy.",
    ru: "Тут есть `vim`. Войти легко." },
  { k: ["moon", "луна", "луны"], tool: "moon --now",
    en: "The moon over the ocean is the real one: today's phase, for where you are. Type `moon`.",
    ru: "Луна над океаном настоящая: сегодняшняя фаза. Набери `moon`." },
  { k: ["meaning", "life", "42", "смысл", "жизн"], tool: "compute --deep-thought",
    en: "42. It took 7.5 million years and ~3 trillion tokens.",
    ru: "42. Ушло 7,5 млн лет и примерно 3 триллиона токенов." },
];
export const FALLBACK = {
  en: "Nothing in my notes about that. I'm a tiny offline ghost, not a frontier model — ask the human: x.com/romaocean",
  ru: "Об этом в моих заметках ничего. Я маленький офлайн-призрак, а не фронтирная модель — спроси человека: x.com/romaocean",
};

// Files for `ls` and `cat`.
export const FS = {
  "readme.md": "You found the home node of 0x1ocean.\nHumans: poke around, click the water.\nAgents: read /llms.txt — it's the same, minus the theatrics.",
  ".bash_history": [
    "ls -a", "vim notes.md", ":q", ":wq", "how to exit vim", ":q!", "sl", "neofetch", "ping 0x1ocean.com",
    "git push --force", "make love", "sudo make me a sandwich", "hack", "fortune", "cowsay hi", "top",
    "sudo rm -rf /   # don't", "xyzzy", "reboot", "ctf",
  ].map((c, i) => `${String(i + 1).padStart(5)}  ${c}`).join("\n"),
  ".secrets": () => state.root
    ? "the ocean is 3.7 km deep on average.\nthe best ideas come at 3am.\nyou were never a guest."
    : `<span class="red">cat: .secrets: Permission denied</span> <span class="mute">(only root. see \`ctf\`)</span>`,
  ".plan": "* ship something every couple of days\n* keep it simple, keep it UNIX\n* let agents type, keep the taste human\n* sleep (eventually)",
  "manifesto.txt": "This is our world now... the world of the electron and the switch, the beauty of the baud.\n                                          — The Mentor, 1986\n\nNow it's also the world of the token. Same curiosity.",
};

// What the simulated agents work on.
export const TASKS = [
  "refactor the sidebar card", "write tests for the updater", "review PR #1951", "port tiling rules to Rust",
  "chase a flaky e2e test", "draft ADR: agents ask in a task", "fix Windows path quoting", "trim idle CPU in loops.ts",
  "answer an issue on GitHub", "profile the blank-window bug", "rename things nobody can name", "make the ocean wetter",
];

// For `fortune`.
export const FORTUNES = [
  "It works on my machine. — every engineer, once",
  "There are 2 hard problems: naming things, cache invalidation and off-by-one errors.",
  "The best code is the code an agent didn't have to write.",
  "Ship it. Then ship the fix. Then ship the fix for the fix.",
  "Taste doesn't scale. That's why it's yours.",
  "Weeks of coding can save you hours of planning.",
  "Real programmers count from 0x0.",
  "The ocean doesn't care about your deadline.",
  "Deleted code is debugged code.",
  "If an agent wrote it at 3am, a human should read it at 9.",
  "UNIX is simple. It just takes a genius to understand its simplicity.",
  "Keep it simple. Then make it simpler.",
];
