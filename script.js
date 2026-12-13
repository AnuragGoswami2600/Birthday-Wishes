/* Personalise this experience here. The PIN is checked entirely in the browser. */
const CONFIG = {
  friendName: 'Shruti Goswami',   
  birthday: '24 December',
  secretCode: '24122009',
  balloonMessages: [
    'You are my favourite notification. ❤️',
    'Your smile makes even an ordinary day beautiful.',
    'You make my little world more special.',
    'On your birthday, I wish you endless happiness and beautiful moments.'
  ],
  letter: `Dear Shruti,\n\nI don't know how to explain how special you are to me in just a few words.\n\nYour smile, your little talks, and the moments we share mean more than you know.\n\nOn your birthday, I wish you happiness, success, peace, and everything your heart desires.\n\nAlways keep smiling and never stop being the beautiful person you are.\n\nHappy Birthday, my love. ❤️\n\nWith lots of love,\nAnurag`,
  // These six real photos are selected from assets/photos/.
  memories: [
    { src: 'assets/photos/Memory-1.jpeg', alt: 'Shruti and Anurag sharing a close moment', caption: 'My favourite place is right beside you. ♡' },
    { src: 'assets/photos/Memory-2.jpeg', alt: 'Shruti and Anurag looking at each other', caption: 'A moment I’ll keep close to my heart. ♡' },
    { src: 'assets/photos/Memory-3.jpeg', alt: 'Shruti and Anurag standing together', caption: 'Every day feels brighter with you. ♡' },
    { src: 'assets/photos/Memory-4.jpeg', alt: 'A close portrait of Shruti and Anurag', caption: 'Your smile is a little bit of magic. ♡' },
    { src: 'assets/photos/Memory-5.jpeg', alt: 'Shruti smiling in a blue and white outfit', caption: 'So grateful for the love we share. ♡' },
    { src: 'assets/photos/Memory-6.jpeg', alt: 'Shruti in a red outfit', caption: 'You make my world feel more beautiful. ♡' }
  ],
};

(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const firstName = CONFIG.friendName.trim().split(/\s+/)[0] || 'you';
  $$('[data-friend]').forEach(el => { el.textContent = CONFIG.friendName; });
  $$('[data-friend-first]').forEach(el => { el.textContent = firstName; });
  $$('[data-birthday]').forEach(el => { el.textContent = CONFIG.birthday.toUpperCase(); });
  $('#letter-content').textContent = CONFIG.letter;

  const sceneNames = ['The secret', 'A welcome', 'Little reasons', 'Make a wish', 'Flowers for you', 'Our memories', 'A letter', 'The final surprise'];
  const scenes = $$('.scene');
  let sceneIndex = 0;
  function showScene(index) {
    sceneIndex = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => {
      const active = i === sceneIndex;
      scene.classList.toggle('active', active);
      scene.setAttribute('aria-hidden', String(!active));
    });
    $('#scene-counter').innerHTML = `${String(sceneIndex + 1).padStart(2, '0')} <i>/</i> 08`;
    $('#progress-fill').style.width = `${(sceneIndex + 1) / scenes.length * 100}%`;
    $('#scene-label').textContent = sceneNames[sceneIndex];
  }
  $$('[data-next]').forEach(button => button.addEventListener('click', () => {
    if (sceneIndex === 1) confetti(44);
    showScene(sceneIndex + 1);
  }));
  $('#replay').addEventListener('click', resetExperience);

  // ATM keypad
  const keypad = $('#keypad');
  let enteredPin = '';
  const pinDisplay = $('#pin-display');
  const pinError = $('#pin-error');
  function renderPin() {
    pinDisplay.replaceChildren();
    for (let i = 0; i < CONFIG.secretCode.length; i++) {
      const dot = document.createElement('span');
      dot.className = `pin-dot${i < enteredPin.length ? ' filled' : ''}`;
      pinDisplay.append(dot);
    }
  }
  function clearPin() { enteredPin = ''; pinError.textContent = ''; renderPin(); }
  function submitPin() {
    if (enteredPin === CONFIG.secretCode) {
      pinError.textContent = '';
      confetti(75);
      ensureAudio(true);
      window.setTimeout(() => showScene(1), 580);
    } else {
      pinError.textContent = 'That PIN didn’t quite fit. Try again, lovely.';
      pinDisplay.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 240 });
      enteredPin = '';
      renderPin();
    }
  }
  const keyValues = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'];
  keyValues.forEach(value => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = `key${value === 'OK' ? ' enter' : value === '⌫' ? ' backspace' : ''}`;
    button.textContent = value; button.setAttribute('aria-label', value === '⌫' ? 'Delete last digit' : value === 'OK' ? 'Submit birthday PIN' : `Digit ${value}`);
    button.addEventListener('click', () => {
      ensureAudio(true);
      if (value === '⌫') { enteredPin = enteredPin.slice(0, -1); pinError.textContent = ''; renderPin(); }
      else if (value === 'OK') submitPin();
      else if (enteredPin.length < CONFIG.secretCode.length) { enteredPin += value; pinError.textContent = ''; renderPin(); if (enteredPin.length === CONFIG.secretCode.length) submitPin(); }
    });
    keypad.append(button);
  });
  $('#clear-pin').addEventListener('click', clearPin);
  renderPin();

  // Interactive balloon notes
  const balloonStage = $('#balloon-stage');
  const balloonColors = [
    ['#ff9ec2', '#ed5f96', '#9a2755'], ['#aa315d', '#741b3d', '#3c0d22'],
    ['#f0c4cb', '#d6a0ac', '#92616d'], ['#ffd1e1', '#ff8ebB', '#c74c7d']
  ];
  let poppedCount = 0;
  CONFIG.balloonMessages.forEach((message, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'balloon'; button.setAttribute('aria-label', `Pop balloon ${index + 1}`);
    button.style.setProperty('--balloon-hi', balloonColors[index % 4][0]);
    button.style.setProperty('--balloon-color', balloonColors[index % 4][1]);
    button.style.setProperty('--balloon-dark', balloonColors[index % 4][2]);
    button.style.setProperty('--delay', `${index * -0.55}s`);
    button.innerHTML = '<span class="balloon-body"></span><span class="balloon-string"></span>';
    button.addEventListener('click', () => {
      if (button.disabled) return;
      button.disabled = true; button.classList.add('popped'); poppedCount++;
      floatHeart(button.getBoundingClientRect()); confetti(15); showBalloonMessage(message);
      $('#balloon-progress').textContent = `${poppedCount} of 4 little notes found`;
      if (poppedCount === CONFIG.balloonMessages.length) {
        $('#balloon-unlock').hidden = false;
        $('#balloon-continue').hidden = false;
      }
    });
    balloonStage.append(button);
  });
  function showBalloonMessage(message) {
    const popup = document.createElement('div'); popup.className = 'balloon-message'; popup.setAttribute('role', 'dialog'); popup.setAttribute('aria-modal', 'true');
    const text = document.createElement('div'); text.textContent = message;
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'A little more ♡'; close.setAttribute('aria-label', 'Close birthday message');
    close.addEventListener('click', () => popup.remove()); popup.append(text, close); document.body.append(popup); close.focus();
  }

  // Candle blow-out
  $('#flame').addEventListener('click', () => {
    if ($('#candle').classList.contains('out')) return;
    $('#candle').classList.add('out'); $('#wish-prompt').hidden = true; $('#wish-result').hidden = false;
    const field = $('#smoke-field');
    for (let i = 0; i < 5; i++) { const smoke = document.createElement('i'); smoke.className = 'smoke'; smoke.style.left = `${48 + Math.random() * 10}%`; smoke.style.animationDelay = `${i * 100}ms`; field.append(smoke); }
    confetti(42); window.setTimeout(() => { $('#cake-continue').hidden = false; }, 650);
  });

  // Six-photo portrait gallery with a full-screen, keyboard-friendly lightbox.
  const galleryPhotos = CONFIG.memories.slice(0, 6);
  const memoryGrid = $('#memory-grid');
  const lightbox = $('#memory-lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCount = $('#lightbox-count');
  let photoIndex = 0;
  let lightboxReturnFocus = null;
  function openLightbox(index, trigger) {
    if (!galleryPhotos.length) return;
    photoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    lightboxReturnFocus = trigger || document.activeElement;
    updateLightbox();
    if (!lightbox.open) lightbox.showModal();
    $('#lightbox-close').focus();
  }
  function updateLightbox() {
    const photo = galleryPhotos[photoIndex];
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt || photo.caption || `Memory ${photoIndex + 1}`;
    lightboxCaption.textContent = photo.caption || '';
    lightboxCount.textContent = `${String(photoIndex + 1).padStart(2, '0')} / ${String(galleryPhotos.length).padStart(2, '0')}`;
  }
  function showAdjacentPhoto(direction) {
    photoIndex = (photoIndex + direction + galleryPhotos.length) % galleryPhotos.length;
    updateLightbox();
  }
  galleryPhotos.forEach((photo, index) => {
    const card = document.createElement('figure');
    card.className = 'memory-card';
    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'memory-open';
    openButton.setAttribute('aria-label', `Open photo ${index + 1}: ${photo.caption}`);
    const image = document.createElement('img');
    image.className = 'memory-image';
    image.src = photo.src;
    image.alt = photo.alt || photo.caption || `Memory ${index + 1}`;
    image.loading = index < 3 ? 'eager' : 'lazy';
    image.decoding = 'async';
    const zoom = document.createElement('span');
    zoom.className = 'memory-zoom';
    zoom.setAttribute('aria-hidden', 'true');
    zoom.textContent = '↗';
    openButton.append(image, zoom);
    openButton.addEventListener('click', () => openLightbox(index, openButton));
    const caption = document.createElement('figcaption');
    caption.className = 'memory-caption';
    caption.textContent = photo.caption || 'A moment to treasure. ♡';
    card.append(openButton, caption);
    image.addEventListener('error', () => {
      openButton.disabled = true;
      openButton.setAttribute('aria-label', `Photo ${index + 1} could not be loaded`);
      image.alt = 'Photo could not be loaded';
      card.classList.add('memory-card-error');
    });
    memoryGrid.append(card);
  });
  $('#lightbox-prev').addEventListener('click', () => showAdjacentPhoto(-1));
  $('#lightbox-next').addEventListener('click', () => showAdjacentPhoto(1));
  $('#lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    if (lightboxReturnFocus?.isConnected) lightboxReturnFocus.focus();
  });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showAdjacentPhoto(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showAdjacentPhoto(1); }
  });

  // Letter envelope
  const envelope = $('#envelope');
  envelope.addEventListener('click', () => {
    if (envelope.classList.contains('open')) return;
    envelope.classList.add('open'); $('#envelope-hint').hidden = true;
    window.setTimeout(() => { $('#letter-card').hidden = false; $('#letter-continue').hidden = false; confetti(21); }, 650);
  });
  $('#letter-close').addEventListener('click', () => { $('#letter-card').hidden = true; $('#letter-continue').hidden = true; envelope.classList.remove('open'); $('#envelope-hint').hidden = false; });

  // Final gift
  $('#gift').addEventListener('click', () => {
    const gift = $('#gift'); if (gift.classList.contains('open')) return;
    gift.classList.add('open'); $('#gift-hint').hidden = true;
    const sparks = $('#gift-sparkles');
    for (let i = 0; i < 18; i++) { const spark = document.createElement('i'); spark.className = 'gift-sparkle'; spark.textContent = i % 3 === 0 ? '♡' : '✦'; spark.style.left = `${30 + Math.random() * 40}%`; spark.style.top = `${20 + Math.random() * 55}%`; spark.style.setProperty('--dx', `${Math.random() * 180 - 90}px`); spark.style.setProperty('--dy', `${-30 - Math.random() * 100}px`); sparks.append(spark); }
    confetti(100); window.setTimeout(() => { $('#final-message').hidden = false; }, 500);
  });

  // Gentle ambient hearts
  const particleField = $('#particle-field');
  function floatAmbientHeart() {
    const heart = document.createElement('span'); heart.className = 'ambient-heart'; heart.textContent = Math.random() > .38 ? '♡' : '✦';
    heart.style.left = `${Math.random() * 100}%`; heart.style.top = `${85 + Math.random() * 18}%`;
    heart.style.setProperty('--size', `${9 + Math.random() * 11}px`); heart.style.setProperty('--duration', `${9 + Math.random() * 9}s`); heart.style.setProperty('--drift', `${Math.random() * 110 - 55}px`);
    particleField.append(heart); window.setTimeout(() => heart.remove(), 19000);
  }
  window.setInterval(floatAmbientHeart, 1600);

  function floatHeart(rect) {
    const heart = document.createElement('span'); heart.className = 'ambient-heart'; heart.textContent = '♡';
    heart.style.left = `${rect.left + rect.width / 2}px`; heart.style.top = `${rect.top + rect.height / 2}px`; heart.style.setProperty('--size', '25px'); heart.style.setProperty('--duration', '2.1s'); heart.style.setProperty('--drift', '24px');
    document.body.append(heart); window.setTimeout(() => heart.remove(), 2200);
  }
  function confetti(amount = 45) {
    const layer = $('#confetti-layer'); const colors = ['#ff8ebb', '#d6a0ac', '#fff2f7', '#7f2648', '#efb7ca'];
    for (let i = 0; i < amount; i++) {
      const bit = document.createElement('i'); bit.className = 'confetti'; bit.style.left = `${Math.random() * 100}%`;
      bit.style.setProperty('--confetti', colors[Math.floor(Math.random() * colors.length)]); bit.style.setProperty('--fall', `${2.3 + Math.random() * 2.3}s`);
      bit.style.setProperty('--drift', `${Math.random() * 180 - 90}px`); bit.style.setProperty('--rot', `${Math.random() * 120}deg`); layer.append(bit);
      window.setTimeout(() => bit.remove(), 5000);
    }
  }

  // A soft Web Audio chime bed (no downloaded track); only starts after a visitor gesture.
  let audioContext = null, masterGain = null, musicTimer = null, musicOn = false, noteStep = 0;
  const toggle = $('#sound-toggle');
  function ensureAudio(autoplay = false) {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioContext = new AudioContextClass(); masterGain = audioContext.createGain(); masterGain.gain.value = 0; masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    if (autoplay && !musicOn) {
      musicOn = true;
      masterGain.gain.setTargetAtTime(.22, audioContext.currentTime, .3);
      toggle.setAttribute('aria-pressed', 'true');
      toggle.setAttribute('aria-label', 'Mute background music');
      $('.sound-label', toggle).textContent = 'Sound on';
      chime();
      musicTimer = window.setInterval(chime, 1750);
    }
  }
  const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
  function chime() {
    if (!musicOn || !audioContext) return;
    const osc = audioContext.createOscillator(); const gain = audioContext.createGain();
    osc.type = 'sine'; osc.frequency.value = notes[noteStep++ % notes.length]; gain.gain.setValueAtTime(.0001, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .16); gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.5);
    osc.connect(gain); gain.connect(masterGain); osc.start(); osc.stop(audioContext.currentTime + 1.55);
  }
  toggle.addEventListener('click', () => {
    ensureAudio(); if (!audioContext) return;
    musicOn = !musicOn; masterGain.gain.setTargetAtTime(musicOn ? .22 : 0, audioContext.currentTime, .3);
    toggle.setAttribute('aria-pressed', String(musicOn)); toggle.setAttribute('aria-label', musicOn ? 'Mute background music' : 'Turn background music on');
    $('.sound-label', toggle).textContent = musicOn ? 'Sound on' : 'Sound off';
    if (musicOn) { chime(); musicTimer = window.setInterval(chime, 1750); } else { window.clearInterval(musicTimer); }
  });

  function resetExperience() {
    clearPin(); poppedCount = 0;
    $$('.balloon').forEach(balloon => { balloon.disabled = false; balloon.classList.remove('popped'); });
    $('#balloon-progress').textContent = '0 of 4 little notes found'; $('#balloon-unlock').hidden = true; $('#balloon-continue').hidden = true;
    $('#candle').classList.remove('out'); $('#wish-prompt').hidden = false; $('#wish-result').hidden = true; $('#cake-continue').hidden = true; $('#smoke-field').replaceChildren();
    photoIndex = 0;
    if (lightbox.open) lightbox.close();
    envelope.classList.remove('open'); $('#envelope-hint').hidden = false; $('#letter-card').hidden = true; $('#letter-continue').hidden = true;
    $('#gift').classList.remove('open'); $('#gift-hint').hidden = false; $('#gift-sparkles').replaceChildren(); $('#final-message').hidden = true;
    $$('.balloon-message').forEach(popup => popup.remove()); $('#confetti-layer').replaceChildren();
    showScene(0);
  }

  showScene(0);
})();
