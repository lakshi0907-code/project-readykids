/**
 * ReadyKids — Dyslexia-Friendly Educational Website
 * script.js
 * Comprehensive logic for accessibility tools, educational games, and UI interactions.
 */

/* ============================================================
   GLOBAL STATE & CONSTANTS
   ============================================================ */
let state = {
  dyslexiaFont: false,
  darkMode: false,
  highContrast: false,
  textSize: 18,
  letterSpacing: 0,
  lineHeight: 1.8,
  rulerActive: false,
  currentOverlay: 'none',
  stars: 0,
  trophies: 0,
  
  // Game Stats
  stats: {
    wordMatch: { completed: 0, stars: 0 },
    memory: { completed: 0, stars: 0 },
    puzzle: { completed: 0, stars: 0 },
    math: { completed: 0, stars: 0 }
  }
};

/* ============================================================
   INITIALIZATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize UI
  initAccessibilityToolbar();
  initRevealAnimations();
  initStatCounters();
  updateProgressDashboard(); // Sync UI with initial state
  initNavbar();
  initTestimonials();

  // Initialize Games
  initWordMatch();
  initMemory();
  initPuzzle();

  // Initialize Stories
  loadStory(0, document.querySelector('.story-tab.active'));

  // Initialize Alphabet Garden & Poem Box
  initAlphabetGarden();
  switchPoemLanguage('english');

  // Global Event Listeners
  window.addEventListener('mousemove', handleRulerMove);
  window.addEventListener('scroll', handleScroll);
});

/* ============================================================
   ACCESSIBILITY TOOLS
   ============================================================ */

function initAccessibilityToolbar() {
  const toggle = document.getElementById('toolbar-toggle');
  const panel = document.getElementById('toolbar-panel');

  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      panel.classList.toggle('open');
    });

    // Close panel when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !panel.contains(e.target)) {
        panel.classList.remove('open');
      }
    });
  }
}

function toggleDyslexiaFont() {
  state.dyslexiaFont = !state.dyslexiaFont;
  document.body.classList.toggle('dyslexia-font', state.dyslexiaFont);
  updateBtn('dyslexia-font-btn', state.dyslexiaFont);
}
function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle('dark-mode', state.darkMode);
  updateBtn('dark-mode-btn', state.darkMode);
}

function toggleHighContrast() {
  state.highContrast = !state.highContrast;
  document.body.classList.toggle('high-contrast', state.highContrast);
  updateBtn('contrast-btn', state.highContrast);
}

function changeTextSize(delta) {
  state.textSize = Math.max(12, Math.min(32, state.textSize + delta));
  document.documentElement.style.setProperty('--font-size-base', `${state.textSize}px`);
}

function changeLetterSpacing(delta) {
  state.letterSpacing = Math.max(0, Math.min(10, state.letterSpacing + delta));
  document.documentElement.style.setProperty('--letter-spacing', `${state.letterSpacing}px`);
}

function changeLineHeight(delta) {
  state.lineHeight = Math.max(1, Math.min(3, state.lineHeight + delta));
  document.documentElement.style.setProperty('--line-height', state.lineHeight);
}

function toggleRuler() {
  state.rulerActive = !state.rulerActive;
  const ruler = document.getElementById('reading-ruler');
  if (ruler) {
    ruler.style.display = state.rulerActive ? 'block' : 'none';
  }
  updateBtn('ruler-btn', state.rulerActive);
}

function handleRulerMove(e) {
  if (state.rulerActive) {
    const ruler = document.getElementById('reading-ruler');
    if (ruler) {
      ruler.style.top = `${e.clientY - 18}px`;
    }
  }
}



function setOverlay(color) {
  const overlay = document.getElementById('color-overlay');
  if (!overlay) return;

  overlay.className = ''; // Reset classes
  if (color !== 'none') {
    overlay.classList.add(color);
  }
  state.currentOverlay = color;
}

function updateBtn(id, isActive) {
  const btn = document.getElementById(id);
  if (btn) {
    btn.textContent = isActive ? 'ON' : 'OFF';
    btn.classList.toggle('on', isActive);
  }
}

function resetSettings() {

  state.dyslexiaFont = false;
  state.darkMode = false;
  state.highContrast = false;
  state.textSize = 18;
  state.letterSpacing = 0;
  state.lineHeight = 1.8;
  state.rulerActive = false;

  state.currentOverlay = 'none';

  document.body.classList.remove('dyslexia-font', 'dark-mode', 'high-contrast');
  document.documentElement.style.setProperty('--font-size-base', '18px');
  document.documentElement.style.setProperty('--letter-spacing', '0px');
  document.documentElement.style.setProperty('--line-height', '1.8');

  const ruler = document.getElementById('reading-ruler');
  if (ruler) ruler.style.display = 'none';

  setOverlay('none');

  // Update all toggle buttons
  ['dyslexia-font-btn', 'dark-mode-btn', 'contrast-btn', 'ruler-btn'].forEach(id => updateBtn(id, false));

  stopSpeech();
}

/* ============================================================
   NAVBAR & UI
   ============================================================ */

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
  });

  // Close mobile menu when link clicked
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      hamburger.classList.remove('active');
    });
  });
}

function handleScroll() {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Handle reveal animations
  revealOnScroll();
}

function initRevealAnimations() {
  revealOnScroll(); // Run once on load
}

function revealOnScroll() {
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach(el => {
    const windowHeight = window.innerHeight;
    const revealTop = el.getBoundingClientRect().top;
    const revealPoint = 150;

    if (revealTop < windowHeight - revealPoint) {
      el.classList.add('active');
    }
  });
}

function initStatCounters() {
  const stats = document.querySelectorAll('.stat-num');
  const options = { threshold: 0.5 };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = +entry.target.getAttribute('data-target');
        animateValue(entry.target, 0, target, 2000);
        observer.unobserve(entry.target);
      }
    });
  }, options);

  stats.forEach(stat => observer.observe(stat));
}

function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerHTML = Math.floor(progress * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/* ============================================================
   SPEECH SYNTHESIS
   ============================================================ */

let speechInstance = null;

function readPageAloud() {
  stopSpeech();
  const text = document.body.innerText;
  speakText(text);
}

function readStoryAloud() {
  stopSpeech();
  const storyContent = document.getElementById('reading-content').innerText;
  speakText(storyContent);
}

function speakText(text) {
  if ('speechSynthesis' in window) {
    speechInstance = new SpeechSynthesisUtterance(text);
    speechInstance.rate = 0.9; // Slightly slower for kids
    speechInstance.pitch = 1.1; // Friendly pitch
    window.speechSynthesis.speak(speechInstance);
  } else {
    alert("Sorry, your browser doesn't support text-to-speech.");
  }
}

function stopSpeech() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/* ============================================================
   GAMES LOGIC
   ============================================================ */

function showGame(gameId) {
  // Update Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.innerText.toLowerCase().includes(gameId === 'wordmatch' ? 'word' : gameId === 'memory' ? 'memory' : 'puzzle')) {
      btn.classList.add('active');
    }
  });

  // Show Container
  document.querySelectorAll('.game-container').forEach(container => {
    container.classList.remove('active');
  });
  document.getElementById(`game-${gameId}`).classList.add('active');

  // Re-init specific game if needed
  if (gameId === 'wordmatch') initWordMatch();
  if (gameId === 'memory') initMemory();
  if (gameId === 'puzzle') initPuzzle();
  if (gameId === 'math') initMath();
}

// --- Math Fun Game ---
let mathScore = 0;
let mathAnswer = 0;

function initMath() {
  const problemEl = document.getElementById('math-problem');
  const optionsEl = document.getElementById('math-options');
  const feedback = document.getElementById('math-feedback');
  
  if (!problemEl || !optionsEl || !feedback) return;
  
  feedback.innerText = '';
  optionsEl.innerHTML = '';

  const num1 = Math.floor(Math.random() * 10) + 1;
  const num2 = Math.floor(Math.random() * 10) + 1;
  const isAddition = Math.random() > 0.5;

  if (isAddition) {
    mathAnswer = num1 + num2;
    problemEl.innerText = `${num1} + ${num2} = ?`;
  } else {
    // Ensure positive result for subtraction
    const n1 = Math.max(num1, num2);
    const n2 = Math.min(num1, num2);
    mathAnswer = n1 - n2;
    problemEl.innerText = `${n1} - ${n2} = ?`;
  }

  // Create options
  let options = [mathAnswer];
  while (options.length < 4) {
    const wrong = Math.floor(Math.random() * 20);
    if (!options.includes(wrong)) options.push(wrong);
  }
  options.sort(() => Math.random() - 0.5);

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'math-opt-btn';
    btn.innerText = opt;
    btn.onclick = () => checkMath(opt, btn);
    optionsEl.appendChild(btn);
  });
}

function checkMath(selected, btn) {
  if (selected === mathAnswer) {
    showFeedback('math-feedback', 'Fantastic! Correct! 🌟', 'success');
    mathScore += 15;
    updateScore('math-score', mathScore);
    addStars(10, 'math');
    launchConfetti();
    btn.style.background = 'var(--green)';
    btn.style.color = 'white';
    setTimeout(initMath, 1500);
  } else {
    showFeedback('math-feedback', 'Not quite, try again! 😊', 'error');
    btn.style.background = 'var(--red)';
    btn.style.color = 'white';
    setTimeout(() => {
      btn.style.background = '';
      btn.style.color = '';
    }, 1000);
  }
}

// --- Word Match Game ---
let wmWords = [
  { word: 'Apple', emoji: '🍎' },
  { word: 'Cat', emoji: '🐱' },
  { word: 'Sun', emoji: '☀️' },
  { word: 'Bird', emoji: '🐦' },
  { word: 'Book', emoji: '📖' },
  { word: 'Fish', emoji: '🐟' },
  { word: 'Tree', emoji: '🌳' },
  { word: 'Star', emoji: '⭐' },
  { word: 'Cake', emoji: '🍰' },
  { word: 'Cloud', emoji: '☁️' }
];
let wmSelected = { word: null, emoji: null };
let wmScore = 0;

function initWordMatch() {
  const gameArea = document.getElementById('wm-game-area');
  const feedback = document.getElementById('wm-feedback');
  feedback.innerText = '';
  gameArea.innerHTML = '';
  wmSelected = { word: null, emoji: null };

  const words = [...wmWords].sort(() => Math.random() - 0.5);
  const emojis = [...wmWords].sort(() => Math.random() - 0.5);

  const wordCol = document.createElement('div');
  wordCol.className = 'wm-col';
  words.forEach(item => {
    const div = document.createElement('div');
    div.className = 'wm-item';
    div.innerText = item.word;
    div.dataset.value = item.word;
    div.onclick = () => selectWM(div, 'word');
    wordCol.appendChild(div);
  });

  const emojiCol = document.createElement('div');
  emojiCol.className = 'wm-col';
  emojis.forEach(item => {
    const div = document.createElement('div');
    div.className = 'wm-item';
    div.innerHTML = `<span class="wm-emoji">${item.emoji}</span>`;
    div.dataset.value = item.word;
    div.onclick = () => selectWM(div, 'emoji');
    emojiCol.appendChild(div);
  });

  gameArea.appendChild(wordCol);
  gameArea.appendChild(emojiCol);
}

function selectWM(el, type) {
  if (el.classList.contains('correct')) return;

  // Clear previous selection in same category
  document.querySelectorAll(`.wm-col:nth-child(${type === 'word' ? 1 : 2}) .wm-item`).forEach(i => i.classList.remove('selected'));

  el.classList.add('selected');
  wmSelected[type] = el;

  if (wmSelected.word && wmSelected.emoji) {
    if (wmSelected.word.dataset.value === wmSelected.emoji.dataset.value) {
      // Correct
      wmSelected.word.classList.add('correct');
      wmSelected.emoji.classList.add('correct');
      wmScore += 10;
      updateScore('wm-score', wmScore);
      showFeedback('wm-feedback', 'Correct! 🎉', 'success');
      addStars(5, 'wordMatch');

      // Check if all matched
      if (document.querySelectorAll('.wm-item.correct').length === wmWords.length * 2) {
        showFeedback('wm-feedback', 'Amazing! You matched them all! 🏆', 'success');
        launchConfetti();
      }
    } else {
      // Wrong
      wmSelected.word.classList.add('wrong');
      wmSelected.emoji.classList.add('wrong');
      setTimeout(() => {
        wmSelected.word.classList.remove('wrong', 'selected');
        wmSelected.emoji.classList.remove('wrong', 'selected');
        wmSelected.word = null;
        wmSelected.emoji = null;
      }, 500);
      showFeedback('wm-feedback', 'Try again! 😊', 'error');
      return;
    }
    wmSelected = { word: null, emoji: null };
  }
}

// --- Memory Game ---
let memItems = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊'];
let memCards = [];
let flippedCards = [];
let memPairs = 0;

function initMemory() {
  const grid = document.getElementById('memory-grid');
  const feedback = document.getElementById('mem-feedback');
  grid.innerHTML = '';
  feedback.innerText = '';
  memPairs = 0;
  updateScore('mem-score', 0);
  flippedCards = [];

  const cardsData = [...memItems, ...memItems].sort(() => Math.random() - 0.5);

  cardsData.forEach((emoji, index) => {
    const card = document.createElement('div');
    card.className = 'mem-card';
    card.innerHTML = `
      <div class="mem-inner">
        <div class="mem-front">?</div>
        <div class="mem-back">${emoji}</div>
      </div>
    `;
    card.dataset.emoji = emoji;
    card.onclick = () => flipCard(card);
    grid.appendChild(card);
  });
}

function flipCard(card) {
  if (flippedCards.length === 2 || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    if (flippedCards[0].dataset.emoji === flippedCards[1].dataset.emoji) {
      // Match
      flippedCards[0].classList.add('matched');
      flippedCards[1].classList.add('matched');
      memPairs++;
      updateScore('mem-score', memPairs);
      flippedCards = [];
      addStars(10, 'memory');
      if (memPairs === memItems.length) {
        showFeedback('mem-feedback', 'You found them all! You have a great memory! 🌟', 'success');
        launchConfetti();
      }
    } else {
      // No match
      setTimeout(() => {
        flippedCards[0].classList.remove('flipped');
        flippedCards[1].classList.remove('flipped');
        flippedCards = [];
      }, 1000);
    }
  }
}

// --- Letter Puzzle ---
let puzzles = [
  // Animals
  { word: 'CAT', emoji: '🐱', category: 'Animals' },
  { word: 'DOG', emoji: '🐶', category: 'Animals' },
  { word: 'FISH', emoji: '🐟', category: 'Animals' },
  { word: 'BIRD', emoji: '🐦', category: 'Animals' },
  { word: 'LION', emoji: '🦁', category: 'Animals' },
  { word: 'FROG', emoji: '🐸', category: 'Animals' },
  { word: 'DUCK', emoji: '🦆', category: 'Animals' },
  // Nature
  { word: 'SUN', emoji: '☀️', category: 'Nature' },
  { word: 'MOON', emoji: '🌙', category: 'Nature' },
  { word: 'TREE', emoji: '🌳', category: 'Nature' },
  { word: 'RAIN', emoji: '🌧️', category: 'Nature' },
  { word: 'SNOW', emoji: '❄️', category: 'Nature' },
  // Food
  { word: 'MILK', emoji: '🥛', category: 'Food' },
  { word: 'EGG', emoji: '🥚', category: 'Food' },
  { word: 'PEAR', emoji: '🍐', category: 'Food' },
  { word: 'CORN', emoji: '🌽', category: 'Food' }
];
let currentPuzzle = null;
let puzScore = 0;

function initPuzzle() {
  const lettersArea = document.getElementById('puzzle-letters');
  const answerArea = document.getElementById('puzzle-answer');
  const feedback = document.getElementById('puz-feedback');
  feedback.innerText = '';

  currentPuzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
  document.getElementById('puzzle-hint').innerText = currentPuzzle.emoji;

  lettersArea.innerHTML = '';
  answerArea.innerHTML = '';

  // Create answer slots
  for (let i = 0; i < currentPuzzle.word.length; i++) {
    const slot = document.createElement('div');
    slot.className = 'puz-slot';
    slot.onclick = () => returnLetter(slot);
    answerArea.appendChild(slot);
  }

  // Create scrambled letters
  const letters = currentPuzzle.word.split('').sort(() => Math.random() - 0.5);
  letters.forEach(char => {
    const l = document.createElement('div');
    l.className = 'puz-letter';
    l.innerText = char;
    l.onclick = () => placeLetter(l);
    lettersArea.appendChild(l);
  });
}

function placeLetter(el) {
  const slots = document.querySelectorAll('.puz-slot');
  for (let slot of slots) {
    if (slot.innerText === '') {
      slot.innerText = el.innerText;
      el.style.visibility = 'hidden';
      slot.dataset.origin = Array.from(el.parentNode.children).indexOf(el);
      break;
    }
  }
}

function returnLetter(slot) {
  if (slot.innerText === '') return;
  const letters = document.getElementById('puzzle-letters').children;
  letters[slot.dataset.origin].style.visibility = 'visible';
  slot.innerText = '';
}

function checkPuzzle() {
  const answer = Array.from(document.querySelectorAll('.puz-slot')).map(s => s.innerText).join('');
  if (answer === currentPuzzle.word) {
    showFeedback('puz-feedback', 'Perfect! You spelled it right! 🦁', 'success');
    puzScore += 20;
    updateScore('puz-score', puzScore);
    addStars(15, 'puzzle');
    launchConfetti();
    setTimeout(initPuzzle, 2000);
  } else {
    showFeedback('puz-feedback', 'Almost there! Try again. 🤔', 'error');
  }
}

/* ============================================================
   STORY ZONE
   ============================================================ */

const stories = [
  {
    title: "Cinderella",
    content: "Once upon a time, there was a kind girl named Cinderella. She had to work very hard for her stepmother. One night, a Fairy Godmother appeared and changed Cinderella's rags into a beautiful gown! She went to a royal ball and danced with the Prince. When the clock struck midnight, she ran away, leaving behind a glass slipper. The Prince searched for the girl who fit the slipper. When he found Cinderella, they lived happily ever after.",
    level: "Medium",
    vocab: ["beautiful", "midnight", "happily"]
  },
  {
    title: "Snow White",
    content: "Snow White was a beautiful princess with skin as white as snow. She lived in a forest with seven friendly dwarfs. One day, she ate a magic apple and fell into a deep sleep. A brave Prince saw her and woke her up with a kiss. Snow White was so happy to be awake! She thanked the dwarfs for their kindness and went to live in the palace with the Prince, where they had many more adventures.",
    level: "Medium",
    vocab: ["princess", "friendly", "kindness"]
  },
  {
    title: "Red Riding Hood",
    content: "Little Red Riding Hood was going to visit her grandmother. She wore a bright red cape. On her way through the forest, she met a big wolf. The wolf tried to trick her, but Red was very smart! She reached her grandmother's house safely and the brave woodcutter helped them stay safe from the wolf. Red learned to always stay on the path and be careful in the woods.",
    level: "Easy",
    vocab: ["grandmother", "woodcutter", "careful"]
  },
  {
    title: "The Ugly Duckling",
    content: "A little bird was born in a farmyard. He looked different from the other ducklings. They were yellow and fluffy, but he was grey and big. He felt very sad and lonely. One day, he saw his reflection in the water and realized he wasn't a duckling at all! He had grown into a beautiful white swan. He flew high into the sky with his new swan friends, feeling happy and proud of who he was.",
    level: "Easy",
    vocab: ["reflection", "realized", "swan"]
  }
];

function loadStory(index, btn) {
  const content = document.getElementById('reading-content');
  const story = stories[index];

  // Update Tabs
  document.querySelectorAll('.story-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');

  // Wrap words in spans for interactive effects
  const words = story.content.split(' ').map(word => `<span class="story-word">${word}</span>`).join(' ');

  content.innerHTML = `
    <div class="story-header">
      <span class="story-level">${story.level} Level</span>
      <h3>${story.title}</h3>
    </div>
    <div class="story-body">${words}</div>
    <div class="story-footer">
      <strong>New Words to Learn:</strong>
      <div class="vocab-list">
        ${story.vocab.map(v => `<span class="vocab-tag">${v}</span>`).join('')}
      </div>
    </div>
  `;

  // Add click listeners to words for text-to-speech
  document.querySelectorAll('.story-word').forEach(wordEl => {
    wordEl.onclick = () => {
      stopSpeech();
      speakText(wordEl.innerText.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""));
    };
  });
}

/* ============================================================
   THEATRE (LEARNING ZONE)
============================================================ */
const theatreItems = [
  { name: "Lion", category: "Animal", icon: "🦁", fact: "The King of the Jungle!" },
  { name: "Elephant", category: "Animal", icon: "🐘", fact: "The largest land animal!" },
  { name: "Monkey", category: "Animal", icon: "🐒", fact: "Loves to swing on trees!" },
  { name: "Giraffe", category: "Animal", icon: "🦒", fact: "Has a very long neck to reach high leaves!" },
  { name: "Tiger", category: "Animal", icon: "🐯", fact: "A powerful wild cat with beautiful stripes!" },
  { name: "Panda", category: "Animal", icon: "🐼", fact: "Loves to eat bamboo and sleep all day!" },
  { name: "Apple", category: "Fruit", icon: "🍎", fact: "An apple a day keeps the doctor away!" },
  { name: "Banana", category: "Fruit", icon: "🍌", fact: "A great source of energy!" },
  { name: "Strawberry", category: "Fruit", icon: "🍓", fact: "Sweet and delicious!" },
  { name: "Orange", category: "Fruit", icon: "🍊", fact: "Juicy and full of Vitamin C!" },
  { name: "Grapes", category: "Fruit", icon: "🍇", fact: "Grow in clusters and can be purple or green!" },
  { name: "Watermelon", category: "Fruit", icon: "🍉", fact: "Super refreshing and mostly made of water!" },
  { name: "Eagle", category: "Bird", icon: "🦅", fact: "A powerful bird of prey!" },
  { name: "Owl", category: "Bird", icon: "🦉", fact: "Very wise and active at night!" },
  { name: "Parrot", category: "Bird", icon: "🦜", fact: "Can mimic human speech!" },
  { name: "Penguin", category: "Bird", icon: "🐧", fact: "A flightless bird that is an excellent swimmer!" },
  { name: "Peacock", category: "Bird", icon: "🦚", fact: "Has beautiful and colorful feathers!" },
  { name: "Flamingo", category: "Bird", icon: "🦩", fact: "Stands on one leg and is pink!" },
  { name: "Red", category: "Color", icon: "🔴", fact: "The color of fire engines and sweet strawberries!" },
  { name: "Blue", category: "Color", icon: "🔵", fact: "The color of the clear sky and the deep ocean!" },
  { name: "Green", category: "Color", icon: "🟢", fact: "The color of fresh grass and leaves on trees!" },
  { name: "Yellow", category: "Color", icon: "🟡", fact: "The color of the bright sun and ripe bananas!" },
  { name: "Circle", category: "Shape", icon: "⭕", fact: "Perfect-ly round like a wheel or a coin!" },
  { name: "Square", category: "Shape", icon: "⬛", fact: "Has four equal sides and four square corners!" },
  { name: "Triangle", category: "Shape", icon: "🔺", fact: "Has three sides and three sharp corners!" },
  { name: "Star", category: "Shape", icon: "⭐", fact: "Has five points and shines brightly in the sky!" }
];

function showTheatreItem() {
  const select = document.getElementById('theatre-item-select');
  const index = parseInt(select.value);
  const item = theatreItems[index];
  const container = document.querySelector('.theatre-container');
  const screenMascot = document.getElementById('theatre-mascot');
  const screenText = document.getElementById('theatre-text');
  const screenName = document.getElementById('theatre-item-name');

  stopSpeech();
  container.classList.add('show-active');
  
  // Update screen content
  screenMascot.innerText = item.icon;
  screenMascot.classList.add('big');
  screenText.innerText = item.fact;
  screenName.innerText = item.name;
  screenName.classList.add('active');

  // Speak the name and fact
  speakText(`${item.name}. ${item.fact}`);
}

function clearTheatre() {
  stopSpeech();
  const container = document.querySelector('.theatre-container');
  const screenMascot = document.getElementById('theatre-mascot');
  const screenText = document.getElementById('theatre-text');
  const screenName = document.getElementById('theatre-item-name');

  container.classList.remove('show-active');
  screenMascot.innerText = "🎨";
  screenMascot.classList.remove('big');
  screenText.innerText = "Welcome! Pick an item to see it in the Theatre...";
  screenName.innerText = "";
  screenName.classList.remove('active');
}

function increaseFontSize() {
  const content = document.getElementById('reading-content');
  let current = parseFloat(window.getComputedStyle(content).fontSize);
  content.style.fontSize = (current + 2) + 'px';
}

function decreaseFontSize() {
  const content = document.getElementById('reading-content');
  let current = parseFloat(window.getComputedStyle(content).fontSize);
  content.style.fontSize = Math.max(14, current - 2) + 'px';
}

/* ============================================================
   REWARDS & PROGRESS
   ============================================================ */

function addStars(count, category) {
  state.stars += count;
  
  if (category && state.stats[category]) {
    state.stats[category].completed += 1;
    state.stats[category].stars += count;
  }
  
  updateProgressDashboard();
  
  // Simple trophy logic
  if (state.stars >= 100 && state.trophies === 0) {
    state.trophies = 1;
    launchConfetti();
  }
}

function updateProgressDashboard() {
  // Update Word Match
  const wmC = document.getElementById('wordmatch-count');
  const wmS = document.getElementById('wordmatch-stars');
  if (wmC) wmC.innerText = state.stats.wordMatch.completed;
  if (wmS) wmS.innerText = state.stats.wordMatch.stars;
  
  // Update Memory
  const mC = document.getElementById('memory-count');
  const mS = document.getElementById('memory-stars');
  if (mC) mC.innerText = state.stats.memory.completed;
  if (mS) mS.innerText = state.stats.memory.stars;
  
  // Update Puzzle
  const pC = document.getElementById('puzzle-count');
  const pS = document.getElementById('puzzle-stars');
  if (pC) pC.innerText = state.stats.puzzle.completed;
  if (pS) pS.innerText = state.stats.puzzle.stars;
  
  // Update Math
  const maC = document.getElementById('math-count');
  const maS = document.getElementById('math-stars');
  if (maC) maC.innerText = state.stats.math.completed;
  if (maS) maS.innerText = state.stats.math.stars;
  
  // Grand Total
  const gtS = document.getElementById('grand-total-stars');
  if (gtS) gtS.innerText = state.stars;
  
  // Calculate Overall Progress (assume 20 total games = 100%)
  const totalCompleted = Object.values(state.stats).reduce((acc, curr) => acc + curr.completed, 0);
  const progressPercent = Math.min(100, Math.round((totalCompleted / 20) * 100));
  
  const fill = document.getElementById('total-progress-fill');
  const text = document.getElementById('total-progress-text');
  if (fill) fill.style.width = progressPercent + '%';
  if (text) text.innerText = progressPercent + '% Overall Progress';
}



/* ============================================================
   TESTIMONIALS CAROUSEL
   ============================================================ */

let currentTestimonial = 0;

function initTestimonials() {
  const track = document.getElementById('testimonials-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const dotsContainer = document.getElementById('carousel-dots');

  if (!track || cards.length === 0) return;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = `dot ${i === 0 ? 'active' : ''}`;
    dot.onclick = () => goToTestimonial(i);
    dotsContainer.appendChild(dot);
  });
}

function updateCarousel() {
  const track = document.getElementById('testimonials-track');
  const width = document.querySelector('.testimonial-card').offsetWidth + 32; // card width + gap
  track.style.transform = `translateX(-${currentTestimonial * width}px)`;

  // Update dots
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === currentTestimonial);
  });
}

function nextTestimonial() {
  const cards = document.querySelectorAll('.testimonial-card');
  currentTestimonial = (currentTestimonial + 1) % cards.length;
  updateCarousel();
}

function prevTestimonial() {
  const cards = document.querySelectorAll('.testimonial-card');
  currentTestimonial = (currentTestimonial - 1 + cards.length) % cards.length;
  updateCarousel();
}

function goToTestimonial(i) {
  currentTestimonial = i;
  updateCarousel();
}

/* ============================================================
   HELPERS & EFFECTS
   ============================================================ */

function updateScore(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerText = value;
}

function showFeedback(id, message, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerText = message;
  el.className = `game-feedback ${type}`;
  setTimeout(() => {
    el.style.opacity = '1';
  }, 10);
}

function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  // Simple confetti effect
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let particles = [];
  for (let i = 0; i < 100; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 10 + 5,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      speed: Math.random() * 5 + 2,
      angle: Math.random() * 6.28
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, 6.28);
      ctx.fill();
      p.y += p.speed;
      p.x += Math.sin(p.angle) * 2;
      if (p.y > canvas.height) p.y = -20;
    });

    if (particles[0].y < canvas.height || particles.some(p => p.y < canvas.height)) {
      requestAnimationFrame(draw);
    }
  }

  canvas.style.display = 'block';
  draw();
  setTimeout(() => {
    canvas.style.display = 'none';
  }, 4000);
}

function submitForm(event) {
  event.preventDefault();
  const success = document.getElementById('form-success');
  const btn = event.target.querySelector('button');

  btn.innerText = 'Sending...';
  btn.disabled = true;

  setTimeout(() => {
    success.classList.add('show');
    event.target.reset();
    btn.innerText = 'Send Message 💌';
    btn.disabled = false;

    setTimeout(() => {
      success.classList.remove('show');
    }, 5000);
  }, 1500);
}

// Subject opening
function openSubject(subject) {
  const gamesSection = document.getElementById('games');
  const readingSection = document.getElementById('reading');
  const theatreSection = document.getElementById('story-theatre');
  const alphabetSection = document.getElementById('alphabet-garden');
  const poemSection = document.getElementById('rhyme-zone');

  if (subject === 'reading') {
    readingSection.scrollIntoView({ behavior: 'smooth' });
  } else if (subject === 'story') {
    theatreSection.scrollIntoView({ behavior: 'smooth' });
  } else if (subject === 'spelling') {
    gamesSection.scrollIntoView({ behavior: 'smooth' });
    showGame('puzzle');
  } else if (subject === 'math') {
    gamesSection.scrollIntoView({ behavior: 'smooth' });
    showGame('math');
  } else if (subject === 'games') {
    gamesSection.scrollIntoView({ behavior: 'smooth' });
  } else if (subject === 'rewards') {
    document.getElementById('rewards').scrollIntoView({ behavior: 'smooth' });
  } else if (subject === 'alphabet') {
    if (alphabetSection) alphabetSection.scrollIntoView({ behavior: 'smooth' });
  } else if (subject === 'poem') {
    if (poemSection) poemSection.scrollIntoView({ behavior: 'smooth' });
  }
}

/* ============================================================
   ALPHABET GARDEN SECTION
   ============================================================ */
const alphabetData = [
  { letter: "A", word: "Apple", emoji: "🍎" },
  { letter: "B", word: "Ball", emoji: "⚽" },
  { letter: "C", word: "Cat", emoji: "🐱" },
  { letter: "D", word: "Dog", emoji: "🐶" },
  { letter: "E", word: "Elephant", emoji: "🐘" },
  { letter: "F", word: "Fish", emoji: "🐟" },
  { letter: "G", word: "Grapes", emoji: "🍇" },
  { letter: "H", word: "Horse", emoji: "🐴" },
  { letter: "I", word: "Ice Cream", emoji: "🍦" },
  { letter: "J", word: "Jug", emoji: "🏺" },
  { letter: "K", word: "Kite", emoji: "🪁" },
  { letter: "L", word: "Lion", emoji: "🦁" },
  { letter: "M", word: "Monkey", emoji: "🐒" },
  { letter: "N", word: "Nest", emoji: "🪹" },
  { letter: "O", word: "Orange", emoji: "🍊" },
  { letter: "P", word: "Parrot", emoji: "🦜" },
  { letter: "Q", word: "Queen", emoji: "👸" },
  { letter: "R", word: "Rabbit", emoji: "🐰" },
  { letter: "S", word: "Sun", emoji: "☀️" },
  { letter: "T", word: "Tiger", emoji: "🐯" },
  { letter: "U", word: "Umbrella", emoji: "☂️" },
  { letter: "V", word: "Violin", emoji: "🎻" },
  { letter: "W", word: "Watermelon", emoji: "🍉" },
  { letter: "X", word: "Xylophone", emoji: "🪘" },
  { letter: "Y", word: "Yak", emoji: "🐂" },
  { letter: "Z", word: "Zebra", emoji: "🦓" }
];

function initAlphabetGarden() {
  const grid = document.getElementById('alphabet-grid');
  if (!grid) return;

  grid.innerHTML = '';
  alphabetData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'alphabet-card';
    card.innerHTML = `
      <div class="card-letters">${item.letter} ${item.letter.toLowerCase()}</div>
      <div class="card-emoji">${item.emoji}</div>
      <div class="card-word">${item.word}</div>
    `;
    card.onclick = () => {
      card.classList.add('pop-active');
      setTimeout(() => card.classList.remove('pop-active'), 500);
      speakAlphabet(item.letter, item.word);
    };
    grid.appendChild(card);
  });
}

function speakAlphabet(letter, word) {
  stopSpeech();
  speakText(`Big ${letter}, small ${letter.toLowerCase()}. ${letter} is for ${word}.`);
}

/* ============================================================
   POEM BOX SECTION
   ============================================================ */
const poems = {
  english: [
    {
      title: "Johny Johny Yes Papa",
      lyrics: "Johny, Johny, Yes, Papa?\nEating sugar? No, Papa.\nTelling lies? No, Papa.\nOpen your mouth, Ha! Ha! Ha!",
      vocab: ["eating", "sugar", "telling", "lies"]
    },
    {
      title: "Twinkle Twinkle Little Star",
      lyrics: "Twinkle, twinkle, little star,\nHow I wonder what you are!\nUp above the world so high,\nLike a diamond in the sky.\nTwinkle, twinkle, little star,\nHow I wonder what you are!",
      vocab: ["twinkle", "wonder", "world", "diamond"]
    },
    {
      title: "Humpty Dumpty",
      lyrics: "Humpty Dumpty sat on a wall,\nHumpty Dumpty had a great fall.\nAll the king's horses and all the king's men,\nCouldn't put Humpty together again.",
      vocab: ["dumpty", "horses", "together", "again"]
    }
  ],
  hindi: [
    {
      title: "आलू कचालू (Aloo Kachaloo)",
      lyrics: "आलू कचालू बेटा कहाँ गए थे?\nबंदर की झोपड़ी में सो रहे थे।\nबंदर ने लात मारी रो रहे थे।\nमम्मी ने प्यार किया हँस रहे थे।\n\n(Aloo kachaloo beta kahan gaye the?\nBandar ki jhopdi mein so rahe the.\nBandar ne laat maari ro rahe the.\nMummy ne pyar kiya hans rahe the.)",
      vocab: ["कहाँ (Where)", "झोपड़ी (Hut)", "रो (Crying)", "हँस (Laughing)"]
    },
    {
      title: "घोड़े की दुम पर (Ghode Ki Dum Par)",
      lyrics: "लकड़ी की काठी, काठी पे घोड़ा,\nघोड़े की दुम पे जो मारा हथौड़ा,\nदौड़ा दौड़ा दौड़ा घोड़ा दुम उठा के दौड़ा!\n\n(Lakdi ki kathi, kathi pe ghoda,\nGhode ki dum pe jo mara hathoda,\nDauda dauda dauda ghoda dum utha ke dauda!)",
      vocab: ["लकड़ी (Wood)", "घोड़ा (Horse)", "हथौड़ा (Hammer)", "दौड़ा (Ran)"]
    },
    {
      title: "चंदा मामा दूर के (Chanda Mama)",
      lyrics: "चंदा मामा दूर के, पुए पकाएं बूर के।\nआप खाएं थाली में, मुन्ने को दें प्याली में।\nप्याली गई टूट, मुन्ना गया रूठ!\nलाएंगे नई प्यालियां, बजा बजा के तालियां!\n\n(Chanda mama door ke, pua pakaye boor ke.\nAap khayein thaali mein, munne ko dein pyaali mein.\nPyaali gayi toot, munna gaya rooth!\nLayenge nayi pyaaliyan, baja baja ke taaliyan!)",
      vocab: ["चंदा मामा (Moon)", "थाली (Plate)", "रूठ (Angry)", "तालियां (Clapping)"]
    }
  ]
};

let currentPoemLanguage = 'english';
let currentPoemIndex = 0;

function switchPoemLanguage(lang) {
  currentPoemLanguage = lang;
  currentPoemIndex = 0;
  stopSpeech();

  const engTab = document.getElementById('poem-tab-english');
  const hinTab = document.getElementById('poem-tab-hindi');
  if (engTab && hinTab) {
    if (lang === 'english') {
      engTab.classList.add('active');
      hinTab.classList.remove('active');
    } else {
      hinTab.classList.add('active');
      engTab.classList.remove('active');
    }
  }

  renderPoemSidebar();
  loadPoem(0);
}

function renderPoemSidebar() {
  const sidebar = document.getElementById('poem-sidebar');
  if (!sidebar) return;

  sidebar.innerHTML = '';
  const list = poems[currentPoemLanguage];
  list.forEach((poem, index) => {
    const btn = document.createElement('button');
    btn.className = `poem-sidebar-btn ${index === currentPoemIndex ? 'active' : ''}`;
    btn.innerText = poem.title;
    btn.onclick = () => {
      stopSpeech();
      document.querySelectorAll('.poem-sidebar-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadPoem(index);
    };
    sidebar.appendChild(btn);
  });
}

function loadPoem(index) {
  currentPoemIndex = index;
  const poem = poems[currentPoemLanguage][index];
  const contentArea = document.getElementById('poem-content-area');
  if (!contentArea) return;

  const lines = poem.lyrics.split('\n').map(line => `<div class="poem-line">${line}</div>`).join('');

  contentArea.innerHTML = `
    <div class="poem-header">
      <h3>${poem.title}</h3>
    </div>
    <div class="poem-body">${lines}</div>
    <div class="poem-footer">
      <strong>Fun Words:</strong>
      <div class="vocab-list">
        ${poem.vocab.map(v => `<span class="vocab-tag">${v}</span>`).join('')}
      </div>
    </div>
  `;
}

function readPoemAloud() {
  stopSpeech();
  const poem = poems[currentPoemLanguage][currentPoemIndex];
  if (!poem) return;

  // Speak Devanagari lines for Hindi to keep it clean, otherwise read normally
  let linesToSpeak = poem.lyrics.split('\n')
    .filter(line => !line.trim().startsWith('('))
    .join('\n');

  if (currentPoemLanguage === 'hindi') {
    speakTextCustom(linesToSpeak, 'hi-IN');
  } else {
    speakTextCustom(linesToSpeak, 'en-US');
  }
}

function speakTextCustom(text, langCode) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    utterance.lang = langCode;

    // Select the best voice matching langCode
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith(langCode));
    if (voice) {
      utterance.voice = voice;
    }

    speechInstance = utterance;
    window.speechSynthesis.speak(utterance);
  } else {
    alert("Sorry, your browser doesn't support text-to-speech.");
  }
}