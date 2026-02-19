// ═══════════════════════════════════════════════════════
//  Flashcard App
// ═══════════════════════════════════════════════════════

// ─── Sample Data ────────────────────────────────────────

const SAMPLE_CARDS = [
  {
    id: "sample_1",
    front: "What is agentic coding?",
    back: "A workflow where an AI agent autonomously writes, edits, tests, and debugs code — using tools in a loop rather than just generating text in one shot."
  },
  {
    id: "sample_2",
    front: "What is Claude Code?",
    back: "Anthropic's CLI tool that brings Claude directly into your terminal. It can read files, edit code, run commands, and handle multi-step engineering tasks autonomously."
  },
  {
    id: "sample_3",
    front: "What is the agentic loop?",
    back: "Think → Act → Observe. The agent reasons about the task, takes an action (tool call), observes the result, then repeats until the task is done."
  },
  {
    id: "sample_4",
    front: "What is tool use (function calling)?",
    back: "The ability for an LLM to invoke structured functions — like reading files, running shell commands, or calling APIs — rather than just producing text."
  },
  {
    id: "sample_5",
    front: "Why does context window size matter for AI agents?",
    back: "Agents accumulate context with each step (tool calls, results, reasoning). A larger context window lets agents handle more complex, multi-step tasks without losing track of earlier information."
  },
  {
    id: "sample_6",
    front: "What is a CLAUDE.md file?",
    back: "A project memory file that gives Claude Code persistent instructions — coding conventions, project structure, preferred tools, and patterns to follow across sessions."
  },
  {
    id: "sample_7",
    front: "What is multi-step task decomposition?",
    back: "Breaking a complex task into smaller sub-tasks the agent executes sequentially. For example: read the code → find the bug → write a fix → run tests → verify the output."
  },
  {
    id: "sample_8",
    front: "What is human-in-the-loop in agentic coding?",
    back: "A pattern where the agent pauses at key decision points to get user approval — like before running destructive commands, making architectural choices, or pushing code."
  }
];

function generateId() {
  return "card_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);
}

// ─── Storage Layer ──────────────────────────────────────

const Storage = {
  STORAGE_KEY: "flashcard_deck_v2",

  load() {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error("Failed to parse stored cards:", e);
      return null;
    }
  },

  save(cards) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cards));
  },

  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};

// ─── App Logic ──────────────────────────────────────────

const App = {
  cards: [],
  currentIndex: 0,
  isFlipped: false,

  init() {
    const stored = Storage.load();
    this.cards = stored || SAMPLE_CARDS.map(c => ({ ...c }));
    if (!stored) this._save();
    this.currentIndex = 0;
    this.isFlipped = false;
    UI.init();
    UI.render();
  },

  nextCard() {
    if (this.cards.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.cards.length;
    this.isFlipped = false;
    UI.render();
  },

  prevCard() {
    if (this.cards.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.cards.length) % this.cards.length;
    this.isFlipped = false;
    UI.render();
  },

  flipCard() {
    if (this.cards.length === 0) return;
    this.isFlipped = !this.isFlipped;
    UI.updateFlip();
  },

  addCard(front, back) {
    const card = { id: generateId(), front, back };
    this.cards.push(card);
    this.currentIndex = this.cards.length - 1;
    this.isFlipped = false;
    this._save();
    UI.render();
  },

  deleteCard() {
    if (this.cards.length === 0) return;
    this.cards.splice(this.currentIndex, 1);
    if (this.currentIndex >= this.cards.length) {
      this.currentIndex = Math.max(0, this.cards.length - 1);
    }
    this.isFlipped = false;
    this._save();
    UI.render();
  },

  _save() {
    Storage.save(this.cards);
  }
};

// ─── UI Layer ───────────────────────────────────────────

const UI = {
  cardContainer: null,
  cardInner: null,
  frontFace: null,
  backFace: null,
  cardCounter: null,
  emptyState: null,
  prevBtn: null,
  nextBtn: null,
  deleteBtn: null,
  addBtn: null,
  modalOverlay: null,
  frontInput: null,
  backInput: null,
  saveBtn: null,
  cancelBtn: null,

  init() {
    this.cardContainer = document.getElementById("card-container");
    this.cardInner = document.getElementById("card-inner");
    this.frontFace = document.querySelector("#card-front p");
    this.backFace = document.querySelector("#card-back p");
    this.cardCounter = document.getElementById("card-counter");
    this.emptyState = document.getElementById("empty-state");
    this.prevBtn = document.getElementById("prev-btn");
    this.nextBtn = document.getElementById("next-btn");
    this.deleteBtn = document.getElementById("delete-btn");
    this.addBtn = document.getElementById("add-btn");
    this.modalOverlay = document.getElementById("modal-overlay");
    this.frontInput = document.getElementById("front-input");
    this.backInput = document.getElementById("back-input");
    this.saveBtn = document.getElementById("save-btn");
    this.cancelBtn = document.getElementById("cancel-btn");

    // Card flip
    this.cardContainer.addEventListener("click", () => App.flipCard());

    // Navigation
    this.prevBtn.addEventListener("click", () => App.prevCard());
    this.nextBtn.addEventListener("click", () => App.nextCard());

    // CRUD
    this.deleteBtn.addEventListener("click", () => {
      if (App.cards.length > 0 && confirm("Delete this card?")) {
        App.deleteCard();
      }
    });
    this.addBtn.addEventListener("click", () => this.showAddModal());
    this.saveBtn.addEventListener("click", () => this._handleSave());
    this.cancelBtn.addEventListener("click", () => this.hideAddModal());

    // Close modal on overlay click
    this.modalOverlay.addEventListener("click", (e) => {
      if (e.target === this.modalOverlay) this.hideAddModal();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Don't fire shortcuts when typing in inputs
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;

      switch (e.key) {
        case "ArrowRight": App.nextCard(); break;
        case "ArrowLeft": App.prevCard(); break;
        case " ":
          e.preventDefault();
          App.flipCard();
          break;
      }
    });
  },

  render() {
    const hasCards = App.cards.length > 0;

    // Toggle card vs empty state
    this.cardContainer.hidden = !hasCards;
    this.cardCounter.hidden = !hasCards;
    this.emptyState.hidden = hasCards;

    // Enable/disable buttons
    this.prevBtn.disabled = !hasCards;
    this.nextBtn.disabled = !hasCards;
    this.deleteBtn.disabled = !hasCards;

    if (hasCards) {
      const card = App.cards[App.currentIndex];
      this.frontFace.textContent = card.front;
      this.backFace.textContent = card.back;
      this.cardCounter.textContent = (App.currentIndex + 1) + " / " + App.cards.length;
    }

    // Reset flip
    this.cardInner.classList.remove("flipped");
  },

  updateFlip() {
    this.cardInner.classList.toggle("flipped", App.isFlipped);
  },

  showAddModal() {
    this.frontInput.value = "";
    this.backInput.value = "";
    this.frontInput.classList.remove("invalid");
    this.backInput.classList.remove("invalid");
    this.modalOverlay.hidden = false;
    this.frontInput.focus();
  },

  hideAddModal() {
    this.modalOverlay.hidden = true;
  },

  _handleSave() {
    const front = this.frontInput.value.trim();
    const back = this.backInput.value.trim();

    // Validate
    let valid = true;
    if (!front) { this.frontInput.classList.add("invalid"); valid = false; }
    else { this.frontInput.classList.remove("invalid"); }
    if (!back) { this.backInput.classList.add("invalid"); valid = false; }
    else { this.backInput.classList.remove("invalid"); }

    if (!valid) return;

    App.addCard(front, back);
    this.hideAddModal();
  }
};

// ─── Start ──────────────────────────────────────────────

App.init();
