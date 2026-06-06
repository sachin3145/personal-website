(function () {
  "use strict";

  const output = document.querySelector("#output");
  const input = document.querySelector("#command");
  const terminal = document.querySelector("#terminal");

  const files = {
    "/home/sachin/about.txt": [
      "Sachin Yadav",
      "",
      "Systems Software Engineer focused on Linux, C++, networking, and reliability.",
      "",
      "Currently building Linux-based embedded networking software for carrier-grade telecom",
      "products at Tejas Networks. Interests include systems programming, operating systems,",
      "networking, performance engineering, and distributed systems.",
    ].join("\n"),
    "/home/sachin/core.txt": [
      "Systems Programming",
      "Linux Internals",
      "Embedded Linux",
      "Networking",
      "Distributed Systems",
      "Performance Optimization",
      "Reliability Engineering",
      "System-Level Debugging",
    ].join("\n"),
    "/home/sachin/skills.txt": [
      "Systems & Operating Systems",
      "  C, C++, Python, Embedded Linux, Linux System Programming",
      "  Processes, Threads, Signals, IPC, Sockets, Daemons, systemd",
      "",
      "Debugging & Reliability",
      "  gdb, Core Dump Analysis, System Logging, Performance Debugging",
      "  Memory Analysis, Root Cause Analysis",
      "",
      "Infrastructure & Tooling",
      "  GNU Make, Git, Bash, Linux CLI, Docker, Docker Compose",
      "  GitHub Actions, Nginx",
      "",
      "Networking",
      "  TCP/IP, Socket Programming, Telecom Access Networks (GPON)",
    ].join("\n"),
    "/home/sachin/experience.txt": [
      "Research & Development Engineer - Tejas Networks",
      "July 2025 - Present | Gurugram, India",
      "  - Design and develop system-level C/C++ components for Linux-based embedded networking software.",
      "  - Contribute to carrier-grade distributed systems across telecom product platforms.",
      "  - Investigate production field issues using gdb, Linux logs, and system debugging tools.",
      "  - Fixed critical concurrency-related defects impacting system stability.",
      "  - Improved observability through structured event logging.",
      "",
      "Research & Development Engineer Intern - Tejas Networks",
      "Jan 2025 - July 2025 | Bengaluru, India",
      "  - Worked on Linux-based telecom access network software with a 15-engineer team.",
      "  - Automated 20+ network validation workflows using Python and internal frameworks.",
      "  - Improved test coverage across weekly releases and 7 hardware platforms.",
      "  - Executed validation using Spirent traffic generators.",
      "",
      "Software Development Engineer Intern - Realty Experts Group",
      "Mar 2024 - Dec 2024 | Remote",
      "  - Developed backend services for a production web platform.",
      "  - Containerized services using Docker.",
      "  - Built CI/CD pipelines using GitHub Actions.",
      "  - Reduced deployment time from about one hour to Git push-based releases.",
      "  - Managed VPS deployments using Nginx and SSL termination.",
    ].join("\n"),
    "/home/sachin/projects/tinybroker.txt": [
      "TinyBroker - High-Performance Publish/Subscribe Message Broker",
      "",
      "A Linux-based publish-subscribe message broker written in modern C++.",
      "",
      "Features",
      "  - Topic-based subscriptions",
      "  - Concurrent publishers and subscribers",
      "  - TCP socket communication",
      "  - Custom wire protocol",
      "  - Event-driven Reactor architecture using epoll",
      "  - Performance benchmarking framework",
      "",
      "Engineering Highlights",
      "  - Started with thread-per-client architecture, then redesigned networking around Reactor.",
      "  - Implemented scalable event-driven I/O using epoll.",
      "  - Built benchmarking tools for throughput, latency, and fan-out analysis.",
      "",
      "Results",
      "  - 8.5x throughput improvement: 14K to 119K messages/sec",
      "  - 6x latency reduction",
      "  - Scaled to 1,000 concurrent subscribers",
      "  - Achieved 325K+ messages/sec fan-out throughput",
      "",
      "Repository: https://github.com/sachin3145/tinybroker",
    ].join("\n"),
    "/home/sachin/education.txt": [
      "University School of Information, Communication & Technology (USICT)",
      "Bachelor of Technology - Computer Science & Engineering",
      "GPA: 9.15/10",
      "2021 - 2025",
    ].join("\n"),
    "/home/sachin/connect.txt": [
      "LinkedIn: https://linkedin.com/in/sachin3145",
      "Email: sachiny8376@gmail.com",
      "GitHub: https://github.com/sachin3145",
    ].join("\n"),
  };

  const dirs = new Set(["/", "/home", "/home/sachin", "/home/sachin/projects"]);
  const commandNames = [
    "about", "banner", "cat", "cd", "clear", "contact", "cp", "curl", "date", "echo",
    "education", "env", "exit", "experience", "find", "grep", "head", "help", "history",
    "less", "ll", "ls", "man", "mkdir", "more", "neofetch", "open", "printf", "pwd",
    "projects", "resume", "rm", "skills", "sudo", "tail", "touch", "tree", "uname",
    "vim", "whoami",
  ];
  const aliases = {
    "?": "help",
    cls: "clear",
    contact: "cat connect.txt",
    about: "cat about.txt",
    skills: "cat skills.txt",
    experience: "cat experience.txt",
    projects: "cat projects/tinybroker.txt",
    education: "cat education.txt",
    resume: "cat about.txt && cat experience.txt && cat projects/tinybroker.txt && cat skills.txt && cat education.txt && cat connect.txt",
    ll: "ls -la",
    more: "less",
  };

  let cwd = "/home/sachin";
  let history = [];
  let historyIndex = 0;
  let lastOutput = "";

  function boot() {
    print("Sachin Yadav terminal portfolio");
    print("Type 'help' for commands. Try: ls, cat about.txt, grep Linux skills.txt, projects, contact");
    print("");
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    }[char]));
  }

  function linkify(value) {
    return escapeHtml(value).replace(
      /(https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,})/g,
      (match) => {
        const href = match.includes("@") && !match.startsWith("http") ? `mailto:${match}` : match;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">${match}</a>`;
      }
    );
  }

  function print(text = "", className = "") {
    const line = document.createElement("div");
    line.className = `line ${className}`.trim();
    line.innerHTML = linkify(String(text));
    output.appendChild(line);
    window.scrollTo(0, document.body.scrollHeight);
  }

  function printBlock(text, className = "") {
    String(text).split("\n").forEach((line) => print(line, className));
  }

  function resolve(path = ".") {
    if (!path || path === ".") return cwd;
    const raw = path.startsWith("/") ? path : `${cwd}/${path}`;
    const parts = [];
    raw.split("/").forEach((part) => {
      if (!part || part === ".") return;
      if (part === "..") parts.pop();
      else parts.push(part);
    });
    return `/${parts.join("/")}` || "/";
  }

  function basename(path) {
    return path === "/" ? "/" : path.split("/").filter(Boolean).pop();
  }

  function children(path, all = false) {
    const prefix = path === "/" ? "/" : `${path}/`;
    const names = new Set();

    dirs.forEach((dir) => {
      if (dir !== path && dir.startsWith(prefix)) {
        const rest = dir.slice(prefix.length);
        if (rest && !rest.includes("/")) names.add(`${rest}/`);
      }
    });

    Object.keys(files).forEach((file) => {
      if (file.startsWith(prefix)) {
        const rest = file.slice(prefix.length);
        if (rest && !rest.includes("/")) names.add(rest);
      }
    });

    const visible = [...names].sort();
    return all ? [".", "..", ...visible] : visible.filter((name) => !name.startsWith("."));
  }

  function statLine(path, name) {
    const full = resolve(path === cwd ? name : `${path}/${name}`);
    const isDir = name.endsWith("/") || dirs.has(full);
    const size = isDir ? 4096 : (files[full] || "").length;
    const mode = isDir ? "drwxr-xr-x" : "-rw-r--r--";
    return `${mode} sachin sachin ${String(size).padStart(5, " ")} Jun 06 23:09 ${name}`;
  }

  function readFile(path) {
    const full = resolve(path);
    if (files[full] === undefined) throw new Error(`cat: ${path}: No such file`);
    return files[full];
  }

  function commandHelp() {
    return [
      "Commands",
      "  help, man           show help",
      "  ls [-la], tree      list portfolio files",
      "  cd, pwd             move around the fake filesystem",
      "  cat, less, head     read sections",
      "  grep PATTERN FILE   search text",
      "  find [PATH]         list all files",
      "  about, skills, experience, projects, education, contact, resume",
      "  open contact|github|linkedin|email|tinybroker",
      "  echo, printf, date, whoami, uname, env, history, clear",
      "  sudo, touch, mkdir, cp, rm, curl are intentionally read-only",
      "",
      "Pipes",
      "  cat skills.txt | grep Linux",
      "  projects | head -20",
      "",
      "Keybinds",
      "  Up/Down history, Tab complete, Ctrl+L clear, Ctrl+U clear input",
      "  Ctrl+A/E line start/end, Ctrl+K delete to end, Ctrl+W delete word",
      "  Ctrl+C cancel, Ctrl+D exit hint, Ctrl+R search history, Alt+B/F move by word",
    ].join("\n");
  }

  function runBase(command, args, stdin) {
    const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
    const long = args.includes("-l") || args.includes("-la") || args.includes("-al");
    const cleanArgs = args.filter((arg) => !arg.startsWith("-"));

    switch (command) {
      case "banner":
        return [
          " ____             _     _         __   __        _            ",
          "/ ___|  __ _  ___| |__ (_)_ __    \\ \\ / /_ _  __| | __ ___   __",
          "\\___ \\ / _` |/ __| '_ \\| | '_ \\    \\ V / _` |/ _` |/ _` \\ \\ / /",
          " ___) | (_| | (__| | | | | | | |    | | (_| | (_| | (_| |\\ V / ",
          "|____/ \\__,_|\\___|_| |_|_|_| |_|    |_|\\__,_|\\__,_|\\__,_| \\_/  ",
        ].join("\n");
      case "help":
      case "man":
        return commandHelp();
      case "pwd":
        return cwd;
      case "whoami":
        return "sachin";
      case "uname":
        return "Linux portfolio 6.6.0-terminal #1 minimal-web x86_64 GNU/Linux";
      case "neofetch":
        return [
          "       .--.        sachin@portfolio",
          "      |o_o |       OS: Linux terminal portfolio",
          "      |:_/ |       Host: plain HTML/CSS/JS",
          "     //   \\ \\      Shell: portfolio-sh",
          "    (|     | )     Focus: systems, Linux, networking",
          "   /'\\_   _/`\\     Editor: C++, Python, Bash",
          "   \\___)=(___/     Project: TinyBroker",
        ].join("\n");
      case "date":
        return new Date().toString();
      case "echo":
        return args.join(" ");
      case "printf":
        return args.join(" ").replace(/\\n/g, "\n").replace(/\\t/g, "\t");
      case "env":
        return [
          "USER=sachin",
          "HOME=/home/sachin",
          "SHELL=/bin/portfolio-sh",
          "EDITOR=vim",
          "LANG=en_US.UTF-8",
          "PORTFOLIO_FOCUS=systems,linux,networking,reliability",
        ].join("\n");
      case "history":
        return history.map((item, index) => `${String(index + 1).padStart(4, " ")}  ${item}`).join("\n");
      case "clear":
        output.innerHTML = "";
        return "";
      case "cd": {
        const target = resolve(cleanArgs[0] || "/home/sachin");
        if (!dirs.has(target)) throw new Error(`cd: ${cleanArgs[0] || ""}: No such directory`);
        cwd = target;
        document.querySelector(".prompt-path").textContent = `:${cwd.replace("/home/sachin", "~") || "/"}`;
        return "";
      }
      case "ls": {
        const target = resolve(cleanArgs[0] || cwd);
        if (files[target] !== undefined) return basename(target);
        if (!dirs.has(target)) throw new Error(`ls: ${cleanArgs[0] || target}: No such file or directory`);
        const list = children(target, all);
        return long ? list.map((name) => statLine(target, name)).join("\n") : list.join("  ");
      }
      case "tree":
        return [
          ".",
          "|-- about.txt",
          "|-- core.txt",
          "|-- skills.txt",
          "|-- experience.txt",
          "|-- projects",
          "|   `-- tinybroker.txt",
          "|-- education.txt",
          "`-- connect.txt",
        ].join("\n");
      case "cat":
      case "less":
      case "vim":
        if (stdin && cleanArgs.length === 0) return stdin;
        return cleanArgs.map(readFile).join("\n");
      case "head": {
        const count = args[0] === "-n" ? Number(args[1]) || 10 : 10;
        const fileArg = args[0] === "-n" ? args[2] : cleanArgs[0];
        const text = stdin || (fileArg ? readFile(fileArg) : "");
        return text.split("\n").slice(0, count).join("\n");
      }
      case "tail": {
        const count = args[0] === "-n" ? Number(args[1]) || 10 : 10;
        const fileArg = args[0] === "-n" ? args[2] : cleanArgs[0];
        const text = stdin || (fileArg ? readFile(fileArg) : "");
        return text.split("\n").slice(-count).join("\n");
      }
      case "grep": {
        const ignoreCase = args.includes("-i");
        const numbered = args.includes("-n");
        const filtered = args.filter((arg) => !arg.startsWith("-"));
        const pattern = filtered[0];
        const fileArg = filtered[1];
        if (!pattern) throw new Error("grep: missing search pattern");
        const text = stdin || (fileArg ? readFile(fileArg) : lastOutput);
        const needle = ignoreCase ? pattern.toLowerCase() : pattern;
        return text.split("\n").map((line, index) => ({ line, index }))
          .filter(({ line }) => (ignoreCase ? line.toLowerCase() : line).includes(needle))
          .map(({ line, index }) => numbered ? `${index + 1}:${line}` : line)
          .join("\n");
      }
      case "find": {
        const target = resolve(cleanArgs[0] || cwd);
        return Object.keys(files)
          .filter((file) => file.startsWith(target === "/" ? "/" : `${target}/`) || file === target)
          .sort()
          .map((file) => file.replace(cwd, "."))
          .join("\n");
      }
      case "open": {
        const links = {
          contact: "mailto:sachiny8376@gmail.com",
          email: "mailto:sachiny8376@gmail.com",
          github: "https://github.com/sachin3145",
          linkedin: "https://linkedin.com/in/sachin3145",
          tinybroker: "https://github.com/sachin3145/tinybroker",
        };
        const key = cleanArgs[0];
        if (!links[key]) throw new Error("open: choose contact, email, github, linkedin, or tinybroker");
        window.open(links[key], "_blank", "noopener,noreferrer");
        return `opened ${links[key]}`;
      }
      case "exit":
        return "logout\nRefresh the page to start a new terminal session.";
      case "sudo":
        return "sachin is already trusted here.";
      case "mkdir":
      case "cp":
      case "rm":
      case "curl":
      case "touch":
        return `${command}: read-only portfolio filesystem`;
      default:
        throw new Error(`${command}: command not found`);
    }
  }

  function expandAlias(line) {
    const [name, ...rest] = line.trim().split(/\s+/);
    return aliases[name] ? `${aliases[name]} ${rest.join(" ")}`.trim() : line;
  }

  function run(line) {
    const expanded = expandAlias(line);
    const segments = expanded.split("&&").map((part) => part.trim()).filter(Boolean);
    let finalText = "";

    segments.forEach((segment) => {
      let piped = "";
      segment.split("|").map((part) => part.trim()).filter(Boolean).forEach((part) => {
        const tokens = part.match(/"[^"]*"|'[^']*'|\S+/g) || [];
        const command = tokens.shift();
        const args = tokens.map((token) => token.replace(/^["']|["']$/g, ""));
        piped = runBase(command, args, piped);
      });
      finalText = finalText ? `${finalText}\n${piped}` : piped;
    });

    lastOutput = finalText;
    return finalText;
  }

  function submitLine(line) {
    const value = line.trim();
    print(`sachin@portfolio:${cwd.replace("/home/sachin", "~") || "/"}$ ${line}`, "command");
    if (!value) return;
    history.push(value);
    historyIndex = history.length;
    try {
      const result = run(value);
      if (result) printBlock(result);
    } catch (error) {
      print(error.message, "error");
    }
  }

  function complete() {
    const value = input.value;
    const parts = value.split(/\s+/);
    const current = parts[parts.length - 1] || "";
    const fileOptions = [...Object.keys(files), ...dirs]
      .map((path) => path.startsWith(cwd) ? path.slice(cwd.length + 1) : path)
      .filter((path) => path && !path.includes("/"));
    const options = parts.length === 1 ? commandNames : fileOptions;
    const matches = options.filter((option) => option.startsWith(current));
    if (matches.length === 1) {
      parts[parts.length - 1] = matches[0];
      input.value = `${parts.join(" ")}${parts.length === 1 ? " " : ""}`;
    } else if (matches.length > 1) {
      print(matches.join("  "), "dim");
    }
  }

  document.querySelector("#prompt").addEventListener("submit", (event) => {
    event.preventDefault();
    const line = input.value;
    input.value = "";
    submitLine(line);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] || "";
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || "";
    } else if (event.key === "Tab") {
      event.preventDefault();
      complete();
    } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      output.innerHTML = "";
    } else if (event.ctrlKey && event.key.toLowerCase() === "u") {
      event.preventDefault();
      input.value = "";
    } else if (event.ctrlKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      input.value = input.value.slice(0, input.selectionStart);
    } else if (event.ctrlKey && event.key.toLowerCase() === "a") {
      event.preventDefault();
      input.setSelectionRange(0, 0);
    } else if (event.ctrlKey && event.key.toLowerCase() === "e") {
      event.preventDefault();
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (event.ctrlKey && event.key.toLowerCase() === "w") {
      event.preventDefault();
      const before = input.value.slice(0, input.selectionStart).replace(/\s*\S+\s*$/, "");
      const after = input.value.slice(input.selectionEnd);
      input.value = before + after;
      input.setSelectionRange(before.length, before.length);
    } else if (event.ctrlKey && event.key.toLowerCase() === "d") {
      event.preventDefault();
      if (input.value) return;
      print("logout", "command");
    } else if (event.ctrlKey && event.key.toLowerCase() === "r") {
      event.preventDefault();
      const latest = [...history].reverse().find((item) => item.includes(input.value));
      if (latest) input.value = latest;
    } else if (event.ctrlKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      print("^C", "command");
      input.value = "";
    } else if (event.altKey && event.key.toLowerCase() === "b") {
      event.preventDefault();
      const left = input.value.slice(0, input.selectionStart);
      const match = left.match(/\s*\S+\s*$/);
      const position = match ? input.selectionStart - match[0].length : 0;
      input.setSelectionRange(position, position);
    } else if (event.altKey && event.key.toLowerCase() === "f") {
      event.preventDefault();
      const right = input.value.slice(input.selectionEnd);
      const match = right.match(/^\s*\S+/);
      const position = match ? input.selectionEnd + match[0].length : input.value.length;
      input.setSelectionRange(position, position);
    }
  });

  terminal.addEventListener("click", () => input.focus());

  boot();
}());
