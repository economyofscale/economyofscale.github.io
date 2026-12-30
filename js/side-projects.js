// Daniel Fixemer — resume site
// Side Projects: renders the cards from SIDE_PROJECTS and opens a pop-up
// with the details when one is clicked. Add a project by adding an entry.

(function () {
  "use strict";

  var SIDE_PROJECTS = [
    {
      id: "japanese-ocr-translator",
      title: "Japanese OCR Translator",
      kicker: "Python · OCR · Local LLM",
      image: "assets/side-projects/japanese-ocr-translator.jpg",
      imageAlt: "Japanese OCR Translator title screen: おはよう turns into “Good morning” above a lake at sunrise",
      summary:
        "Reads Japanese scans, photos and PDFs and translates them, " +
        "entirely on your own computer.",
      description: [
        "Drop in a scan, photo or PDF and the app recognizes the printed " +
        "Japanese, then puts the translation beside the original page. " +
        "Numbered text blocks show which passages belong together.",
        "Text recognition uses YomiToku by Kotaro Kinoshita, and a local language " +
        "model running in Ollama does the translation, so your documents are " +
        "never uploaded. For non-commercial use only (CC BY-NC-SA 4.0)."
      ],
      highlights: [
        "Horizontal and vertical text, including tables, figures and reading order",
        "Translates into English, German, French or Spanish",
        "Adjusts the wording to the kind of text: business, legal, technical, menus, manga and more",
        "Manga mode translates each speech bubble on its own, in reading order",
        "Keeps text colors, bold and italic in the translation",
        "Export to Markdown, HTML, JSON, CSV or searchable PDF"
      ],
      stack: ["Python", "YomiToku", "Ollama", "Qwen3", "OpenCV", "JavaScript"],
      links: [
        { label: "View on GitHub", href: "https://github.com/economyofscale/japanese-ocr-translator", primary: true }
      ]
    },
    {
      id: "voice-time-log",
      title: "Voice Time Log",
      kicker: "JavaScript · Python · Speech-to-text",
      image: "assets/side-projects/voice-time-log.jpg",
      imageAlt: "Voice Time Log: dictation guide, daily and weekly gauges, and the day's time entries",
      summary:
        "Speak what you worked on and it becomes a structured time entry, " +
        "transcribed locally so nothing leaves your machine.",
      description: [
        "Press record, say what you worked on, and the app transcribes it with " +
        "CrisperWhisper 2.0, picks out the project, task, description and " +
        "duration, and files the entry under the right day.",
        "Transcription runs in a small local Python service and every entry is " +
        "stored on your device, so your speech and your time log stay private."
      ],
      highlights: [
        "Offline transcription in English and German",
        "Spoken field markers: say “Project … Task … Description …” to fill each field",
        "Built-in parser that turns “half an hour” into 30 minutes, with optional Claude parsing",
        "Every entry can be edited before it is saved",
        "Calendar, daily and weekly progress gauges, and a read-aloud summary of any day",
        "Export to CSV (Excel-friendly) or JSON"
      ],
      stack: ["JavaScript", "Vite", "Python", "FastAPI", "Web Audio", "IndexedDB", "Claude API"],
      links: [
        { label: "View on GitHub", href: "https://github.com/economyofscale/voice-time-log-whisper", primary: true }
      ]
    },
    {
      id: "handheld-player",
      title: "Handheld Player",
      kicker: "JavaScript · Three.js · Emulation",
      image: "assets/side-projects/handheld-player.jpg",
      imageAlt: "Handheld Player from the front and in free view, turned to one side while the game keeps running on its screen",
      summary:
        "A 3D handheld console in the browser, running a Game Boy emulator " +
        "I wrote from scratch. Spin it around while you play.",
      description: [
        "A 3D handheld you can turn and zoom in the browser, with an emulator " +
        "written from scratch in about 1,100 lines of plain JavaScript. The LCD " +
        "is part of the 3D model, so the game keeps running at every angle.",
        "No games are included. It runs a small built-in demo, or a ROM file you " +
        "own, which is read locally and never uploaded. Any canvas game can also " +
        "be plugged in as the cartridge."
      ],
      highlights: [
        "Full SM83 CPU; passes Blargg’s cpu_instrs test ROMs",
        "Graphics with sprites, window and scroll effects, plus four-channel sound through Web Audio",
        "MBC1, MBC2, MBC3 (with real-time clock) and MBC5 cartridges, with battery saves in the browser",
        "Free view: drag to rotate the device while the game keeps running",
        "Touch version for phones; no build step and no dependencies"
      ],
      stack: ["JavaScript", "Three.js", "Web Audio", "Canvas", "ES modules"],
      links: [
        { label: "View on GitHub", href: "https://github.com/economyofscale/handheld-player", primary: true },
        { label: "Play it online", href: "https://economyofscale.github.io/handheld-player/" }
      ]
    }
  ];

  var grid = document.getElementById("side-grid");
  var modal = document.getElementById("side-modal");
  if (!grid || !modal) return;

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  grid.innerHTML = SIDE_PROJECTS.map(function (p) {
    return (
      '<button class="side-card" type="button" data-project="' + esc(p.id) + '" aria-haspopup="dialog">' +
        '<span class="side-card__media">' +
          '<img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" loading="lazy">' +
        '</span>' +
        '<span class="side-card__body">' +
          '<span class="side-card__kicker">' + esc(p.kicker) + '</span>' +
          '<span class="side-card__title">' + esc(p.title) + '</span>' +
          '<span class="side-card__summary">' + esc(p.summary) + '</span>' +
          '<span class="side-card__more">View details <span aria-hidden="true">&rarr;</span></span>' +
        '</span>' +
      '</button>'
    );
  }).join("");

  var content = document.getElementById("side-modal-content");
  var closeBtn = document.getElementById("side-modal-close");
  var lastTrigger = null;

  function render(p) {
    return (
      '<img class="side-modal__img" src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '">' +
      '<div class="side-modal__text">' +
        '<p class="side-modal__kicker">' + esc(p.kicker) + '</p>' +
        '<h3 class="side-modal__title" id="side-modal-title">' + esc(p.title) + '</h3>' +
        p.description.map(function (d) { return '<p>' + esc(d) + '</p>'; }).join("") +
        '<h4 class="side-modal__label">Highlights</h4>' +
        '<ul class="side-modal__list">' +
          p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join("") +
        '</ul>' +
        '<h4 class="side-modal__label">Built with</h4>' +
        '<ul class="tags">' +
          p.stack.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") +
        '</ul>' +
        '<div class="side-modal__actions">' +
          p.links.map(function (l) {
            return '<a class="button ' + (l.primary ? "button--primary" : "button--ghost") +
              '" href="' + esc(l.href) + '" target="_blank" rel="noopener">' +
              esc(l.label) + ' <span aria-hidden="true">&#8599;</span></a>';
          }).join("") +
        '</div>' +
      '</div>'
    );
  }

  function onKeyDown(e) {
    if (e.key === "Escape") close();
  }

  function open(p, trigger) {
    lastTrigger = trigger;
    content.innerHTML = render(p);
    modal.hidden = false;
    modal.querySelector(".side-modal__panel").scrollTop = 0;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeBtn.focus();
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKeyDown);
    if (lastTrigger) lastTrigger.focus();
  }

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".side-card");
    if (!card) return;
    var p = SIDE_PROJECTS.filter(function (x) { return x.id === card.dataset.project; })[0];
    if (p) open(p, card);
  });

  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) close();
  });
})();
