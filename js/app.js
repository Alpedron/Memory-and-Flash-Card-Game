/* --------------- Game Toggle JS --------------- */
document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.getElementById('game-toggle');
  const memGameMode = document.getElementById('memory-game');
  const flashGameMode = document.getElementById('flash-game');
  const modeStatus = document.getElementById('mode-status');

  // start with memory game mode and hide the flash game mode
  memGameMode.classList.remove('hidden');
  flashGameMode.classList.add('hidden');
  modeStatus.textContent = 'Memory Game Mode';
  if (typeof memGameMode === 'function') memGameMode(); 

  // toggle switch between modes 
  toggleButton.addEventListener('click', () => {
    const showingMemory = !memGameMode.classList.contains('hidden');

    if (showingMemory) {
      memGameMode.classList.add('hidden');
      flashGameMode.classList.remove('hidden');
      modeStatus.textContent = "Flash Game Mode";
      toggleButton.textContent = "Switch to Memory Game Mode";
      if (typeof flashGameMode === 'function') flashGameMode();
    } 
    else {
      flashGameMode.classList.add('hidden');
      memGameMode.classList.remove('hidden');
      modeStatus.textContent = "Memory Game Mode";
      toggleButton.textContent = "Switch to Flash Game Mode";
      if (typeof memGameMode === 'function') memGameMode();
    }
  });
});


/* --------------- Memory Cards JS ------------- */
const gridContainer = document.querySelector(".grid-container");

// Polite message - displays whether pair chosen is a match or not
const statusEl = document.getElementById('status') || (() => {
  const el = document.createElement('div');
  el.id = 'status';
  el.setAttribute('aria-live', 'polite');
  el.className = 'status-msg'; 
  gridContainer.insertAdjacentElement('afterend', el);
  return el;
})();

let memcards = [];
let firstMemCard, secondMemCard;
let lockBoard = false;
let isAnimating = false;
let moves = 0;
let matchedPairs = 0; 

// move counter 
document.querySelector(".score").textContent = moves;
const scoreWrap = document.querySelector('#memory-game .score')?.parentElement;
if (scoreWrap && gridContainer) {
  gridContainer.insertAdjacentElement('beforebegin', scoreWrap);
}

// for memory card image data to run locally in index.html for project submission
/*
const MEMCARDS_DATA = [
  { "image": "assets/g01_banshee.png", "name": "banshee" },
  { "image": "assets/g02_sinanju.png", "name": "sinanju" },
  { "image": "assets/g03_zaku.png", "name": "zaku" },
  { "image": "assets/g04_rx78-2.png", "name": "rx 78-2" },
  { "image": "assets/g05_unicorn.png", "name": "unicorn" },
  { "image": "assets/g06_nu.png", "name": "V gundam" }
];

memcards = [...MEMCARDS_DATA, ...MEMCARDS_DATA];
shuffleMemCards();
generateMemCards(); 
*/ 

// Fetch and initialize memory cards data from json file if running from live server
// Fetch wont work on local so I added the above data. but i can use json for github pub
fetch("./data/memcards.json")
  .then((res) => res.json())
  .then((cards) => {
    memcards = [...cards, ...cards]; 
    shuffleMemCards();
    generateMemCards();
  })
  .catch(err => console.error("Failed to load memcards.json", err)); 
  
// fx to shuffle memory card so they appear in random order
function shuffleMemCards() {
  let currentIndex = memcards.length,
    randomIndex,
    temporaryValue;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;
    temporaryValue = memcards[currentIndex];
    memcards[currentIndex] = memcards[randomIndex];
    memcards[randomIndex] = temporaryValue;
  }
}

// fx to generate the memory cards and attach event listeners for hover, press, click
function generateMemCards() {
  for (let memcard of memcards) {
    const memcardElement = document.createElement("div");
    memcardElement.classList.add("memcard");
    memcardElement.setAttribute("data-name", memcard.name);
    memcardElement.innerHTML = `
      <div class="front">
        <img class="front-image" src="${memcard.image}" alt="${memcard.name}" />
      </div>
      <div class="back"></div>
    `;
    memcardElement.setAttribute("tabindex", "0");
    memcardElement.setAttribute("role", "button");
    memcardElement.setAttribute("aria-pressed", "false");
    memcardElement.setAttribute("aria-label", `Card ${memcard.name}`);
    gridContainer.appendChild(memcardElement);
    memcardElement.addEventListener("click", flipMemCard);
    memcardElement.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipMemCard.call(memcardElement);
      }
    });
  }
}

// fx to flip memory card and game logic for matching/mismatching pairs
function flipMemCard() {
  if (lockBoard) return;
  if (this.classList.contains("matched") || this.classList.contains("flipped")) return;
  if (this === firstMemCard) return;
  if (!firstMemCard) {
    isAnimating = true;      
    this.classList.add("flipped");
    this.setAttribute("aria-pressed", "true");
    firstMemCard = this;
    return;
  }
    
  this.classList.add("flipped");
  this.setAttribute("aria-pressed", "true");
  secondMemCard = this;
  moves++; //increment move counter
  document.querySelector(".score").textContent = moves;
  lockBoard = true;
  gridContainer.classList.add("is-busy"); 
  checkForMatch();
}

// fx to check for matching pairs and show polite message
function checkForMatch() { 
  const isMatch = firstMemCard.dataset.name === secondMemCard.dataset.name;
  statusEl.textContent = isMatch ? 'Match!' : 'Not a match.';
  isMatch ? disableMemCards() : unflipMemCards();
}

// fx to disable cards that are matched and show total moves once all pairs matched
function disableMemCards() {
  firstMemCard.classList.add("flipped", "matched");
  secondMemCard.classList.add("flipped", "matched");
  firstMemCard.setAttribute("aria-disabled", "true");
  secondMemCard.setAttribute("aria-disabled", "true");
  firstMemCard.removeEventListener("click", flipMemCard);
  secondMemCard.removeEventListener("click", flipMemCard);
  matchedPairs++;
  if (matchedPairs === memcards.length / 2) {
    setTimeout(() => {
      alert(`You won in ${moves} moves!`);
    }, 300);
  }
  resetBoard();
  isAnimating = false;
  lockBoard = false;
}

// fx to unflip cards that don't match
function unflipMemCards() {
  const UNFLIP_DELAY = 600;
  setTimeout(() => {
    firstMemCard.classList.remove("flipped");
    secondMemCard.classList.remove("flipped");
    firstMemCard.setAttribute("aria-pressed", "false");
    secondMemCard.setAttribute("aria-pressed", "false");
    resetBoard();
    isAnimating = false;
    lockBoard = false;
  }, UNFLIP_DELAY);
}

//fx to reset board state
function resetBoard() {
  firstMemCard = null;
  secondMemCard = null;
  lockBoard = false;
  gridContainer.classList.remove("is-busy");
}

// fx to restart memory card game mode
function restart() {
  resetBoard();
  isAnimating = false;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  shuffleMemCards();
  document.querySelector(".score").textContent = moves;
  gridContainer.innerHTML = "";
  generateMemCards();
}

/* ------------Flashcards Game JS ------------------*/
// initialize game and elements 
document.addEventListener('DOMContentLoaded', () => {
  const container = document.querySelector(".flashcard-container");
  if (!container) {
    console.warn("[flash] .flashcard-container not found; skipping flash init.");
    return;
  }

  const flipBtn = document.getElementById("flipBtn");
  const againBtn = document.getElementById("againBtn");
  const gotItBtn = document.getElementById("gotItBtn");
  const prevArrow = document.getElementById("prev-card");
  const nextArrow = document.getElementById("next-card");
  const flashcards = [ 
    { front: "ㄱ", back: "g/k (giyok)" },
    { front: "ㄴ", back: "n (nieun)" },
    { front: "ㄷ", back: "d/t (digeut)" },
    { front: "ㄹ", back: "r/l (rieul)" },
    { front: "ㅁ", back: "m (mieum)" },
    { front: "ㅂ", back: "b/p (bieup)" },
    { front: "ㅅ", back: "s (siot)" },
    { front: "ㅇ", back: "ng / silent (ieung)" },
    { front: "ㅈ", back: "j (jieut)" },
    { front: "ㅊ", back: "ch (chieut)" },
    { front: "ㅋ", back: "k (kieuk)" },
    { front: "ㅌ", back: "t (tieut)" },
    { front: "ㅍ", back: "p (pieup)" },
    { front: "ㅎ", back: "h (hieut)" },
    { front: "ㅏ", back: "a" },
    { front: "ㅑ", back: "ya" },
    { front: "ㅓ", back: "eo" },
    { front: "ㅕ", back: "yeo" },
    { front: "ㅗ", back: "o" },
    { front: "ㅛ", back: "yo" },
    { front: "ㅜ", back: "u" },
    { front: "ㅠ", back: "yu" },
    { front: "ㅡ", back: "eu" },
    { front: "ㅣ", back: "i" },
  ];

  let currentIndex = 0;
  let gotItCount = 0;
  let hasInteracted = false;

  // Progress bar
const flashStage = document.getElementById('flash-stage');
const progressDisplay = document.getElementById('progress-display') 
  || Object.assign(document.createElement('div'), { id: 'progress-display' });

if (flashStage.firstChild !== progressDisplay) {
  flashStage.insertBefore(progressDisplay, flashStage.firstChild);
}
  function updateProgress() {
    progressDisplay.textContent = `Card: ${currentIndex + 1}/${flashcards.length} | Got It: ${gotItCount}`;
  }

  // fx to create the flash card
  function createCard(frontText, backText) {
    container.innerHTML = "";
    const card = document.createElement("div");
    card.classList.add("card");

    const inner = document.createElement("div");
    inner.classList.add("card__inner");

    const front = document.createElement("div");
    front.classList.add("card__face", "card__face--front");
    front.textContent = frontText;

    const back = document.createElement("div");
    back.classList.add("card__face", "card__face--back");
    back.textContent = backText;

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
    container.appendChild(card);

    hasInteracted = false;
    setActionEnabled(false);
    updateNavEnabled(); 

    inner.addEventListener("click", () => {
      inner.classList.toggle("is-flipped");
      if (!hasInteracted) {
        hasInteracted = true;
        setActionEnabled(true);
        updateNavEnabled();
      }
    });
  }

  // enable / disable got it and again buttons depending on flip status of flashcard
  function setActionEnabled(enabled) {
    if (gotItBtn) gotItBtn.disabled = !enabled;
    if (againBtn) againBtn.disabled = !enabled;
  }

  // Fxs to enable/disable arrow buttons depending on flip status
  function setDisabled(el, disabled) {
    if (!el) return;
    el.disabled = disabled;
    el.setAttribute("aria-disabled", disabled ? "true" : "false");
  }

  function updateNavEnabled() {
    setDisabled(prevArrow, currentIndex <= 0);
    setDisabled(nextArrow, !hasInteracted || currentIndex >= flashcards.length - 1);
  }

  function goTo(delta) {
    if (delta > 0 && !hasInteracted) return;
    const newIndex = currentIndex + delta;
    if (newIndex < 0 || newIndex >= flashcards.length) return;
    currentIndex = newIndex;
    createCard(flashcards[currentIndex].front, flashcards[currentIndex].back);
    updateProgress();
  }

  // Add event listeners
  if (prevArrow) prevArrow.addEventListener("click", () => goTo(-1));
  if (nextArrow) nextArrow.addEventListener("click", () => goTo(1));
  if (flipBtn) {
    flipBtn.addEventListener("click", () => {
      const inner = document.querySelector(".card__inner");
      if (!inner) return;
      inner.classList.toggle("is-flipped");
      if (!hasInteracted) {
        hasInteracted = true;
        setActionEnabled(true);
        updateNavEnabled();
      }
    });
  }
  if (gotItBtn) {
    gotItBtn.addEventListener("click", () => {
      gotItCount++;
      currentIndex = (currentIndex + 1) % flashcards.length;
      if (currentIndex === 0) {
        alert(`You got ${gotItCount}/${flashcards.length} correct answers.`);
        gotItCount = 0;
      }
      createCard(flashcards[currentIndex].front, flashcards[currentIndex].back);
      updateProgress();
    });
  }
  if (againBtn) {
    againBtn.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % flashcards.length;
      if (currentIndex === 0) {
        alert(`You got ${gotItCount}/${flashcards.length} correct answers.`);
        gotItCount = 0;
      }
      createCard(flashcards[currentIndex].front, flashcards[currentIndex].back);
      updateProgress();
    });
  }

  // event listener for keyboard press for enter or space key
  document.addEventListener('keydown', (e) => {
    const flashVisible = !document.getElementById('flash-game')?.classList.contains('hidden');
    if (!flashVisible) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const inner = document.querySelector('.card__inner');
      if (!inner) return;
      inner.classList.toggle('is-flipped');
      if (!hasInteracted) {
        hasInteracted = true;
        setActionEnabled(true);
        updateNavEnabled();
      }
      return;
    }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(-1); }
  });

  // Initialialize
  createCard(flashcards[currentIndex].front, flashcards[currentIndex].back);
  updateProgress();
});