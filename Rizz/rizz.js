(() => {
  'use strict';

  /* =========================================================
     DOM References
     ========================================================= */
  const stages = Array.from(document.querySelectorAll('.stage'));
  const bgDecor = document.getElementById('bgDecor');
  const toastEl = document.getElementById('toast');

  // Audio controls
  const bgm = document.getElementById('bgm');
  const vinylToggle = document.getElementById('vinylToggle');
  const vinylStatus = document.getElementById('vinylStatus');

  // Stage 1
  const btnYesMe = document.getElementById('btnYesMe');
  const btnWrongPerson = document.getElementById('btnWrongPerson');

  // Stage 2
  const btnShowPlan = document.getElementById('btnShowPlan');

  // Stage 3
  const agendaSlides = Array.from(document.querySelectorAll('.agenda-slide'));
  const agendaProgressFill = document.getElementById('agendaProgressFill');
  const agendaStepLabel = document.getElementById('agendaStepLabel');
  const agendaDotsWrap = document.getElementById('agendaDots');
  const btnPrevSlide = document.getElementById('btnPrevSlide');
  const btnNextSlide = document.getElementById('btnNextSlide');

  // Stage 4
  const polaroidStack = document.getElementById('polaroidStack');
  const stackEmpty = document.getElementById('stackEmpty');
  const stackCounter = document.getElementById('stackCounter');
  const btnReplayStack = document.getElementById('btnReplayStack');
  const btnLastQuestion = document.getElementById('btnLastQuestion');

  // Stage 5
  const btnYesForever = document.getElementById('btnYesForever');
  const btnNo = document.getElementById('btnNo');
  const proposalButtons = document.getElementById('proposalButtons');
  const proposalNote = document.getElementById('proposalNote');

  // Stage 6
  const confettiCanvas = document.getElementById('confettiCanvas');
  const typingTextEl = document.getElementById('typingText');
  const typingCursorEl = document.getElementById('typingCursor');
  const receiptDateEl = document.getElementById('receiptDate');
  const btnReplayAll = document.getElementById('btnReplayAll');

  /* =========================================================
     State
     ========================================================= */
  let toastTimer = null;
  let audioAvailable = true;
  let currentStage = 1;
  let currentSlide = 0;

  // Polaroid photo data (relative paths ./assets/photo1.jpg -> photo6.jpg)
  const PHOTOS = [
    {
      src: './assets/photo1.jpg',
      tag: 'Exhibit A',
      caption: 'Illegal level of cute (3 angles, zero flaws)',
      emoji: '📸',
      bg: 'linear-gradient(135deg, #FFE4E6, #FBCFE8)'
    },
    {
      src: './assets/photo2.jpg',
      tag: 'Exhibit B',
      caption: 'Those pinchable cheeks & that little flower',
      emoji: '🌼',
      bg: 'linear-gradient(135deg, #FEF3C7, #FFE4E6)'
    },
    {
      src: './assets/photo3.jpg',
      tag: 'Exhibit C',
      caption: 'Always-smiling eyes that stole my whole heart',
      emoji: '🥰',
      bg: 'linear-gradient(135deg, #FCE7F3, #FFEDD5)'
    },
    {
      src: './assets/photo4.jpg',
      tag: 'Exhibit D',
      caption: 'Total princess energy in pink, Baby',
      emoji: '🎀',
      bg: 'linear-gradient(135deg, #FFE4E6, #E0E7FF)'
    },
    {
      src: './assets/photo5.jpg',
      tag: 'Exhibit E',
      caption: 'Thanaka cheeks officially certified 100% squishy',
      emoji: '🥺',
      bg: 'linear-gradient(135deg, #FEF9C3, #FFE4E6)'
    },
    {
      src: './assets/photo6.jpg',
      tag: 'Exhibit F',
      caption: 'Pretty flowers, still prettier than all of them, Ma Ma',
      emoji: '🌺',
      bg: 'linear-gradient(135deg, #DCFCE7, #FCE7F3)'
    }
  ];

  let topPhotoIndex = 0;

  // Runaway "No" messages (exact order required)
  const NO_MESSAGES = [
    'Are you really sure you can\'t do this? 🥺',
    'Today is such a pretty day, think again! ✨',
    'Po Po, don\'t break my heart like this...',
    'I\'m literally gonna cry right now 😭'
  ];
  let noDodgeCount = 0;
  let yesScale = 1;
  let lastNoDodgeTime = 0;

  // Closing typing line (exact text required)
  const CLOSING_LINE =
    "Thank you for choosing me, my baby, my honey, my sweetheart. I can't wait to see Bagan sunrises, chase ocean waves, grow old in our highland flower garden, and build the happiest life with you. I love you so much, Ma Ma.";
  let typingTimer = null;

  // Confetti animation handle
  let confettiRaf = null;
  let confettiParticles = [];

  /* =========================================================
     Toast Helper
     ========================================================= */
  function showToast(message, duration = 2600) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, duration);
  }

  /* =========================================================
     Floating Background Hearts & Sparkles
     ========================================================= */
  function initBgDecor() {
    const symbols = ['💗', '💕', '✨', '💖', '🌸', '♡', '💫'];
    const count = 16;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'bg-float';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 96}%`;
      el.style.fontSize = `${13 + Math.random() * 14}px`;
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 44}px`);
      el.style.animationDuration = `${11 + Math.random() * 10}s`;
      el.style.animationDelay = `${-Math.random() * 14}s`;
      frag.appendChild(el);
    }

    bgDecor.appendChild(frag);
  }

  /* =========================================================
     Tap / Click Heart Trail
     ========================================================= */
  function initHeartTrail() {
    const hearts = ['💗', '💖', '💕', '✨', '❤️'];
    let lastSpawn = 0;

    document.addEventListener('pointerdown', (e) => {
      const now = Date.now();
      if (now - lastSpawn < 65) return;
      lastSpawn = now;

      const burst = 2;
      for (let i = 0; i < burst; i += 1) {
        const el = document.createElement('span');
        el.className = 'tap-heart';
        el.textContent = hearts[(Math.floor(Math.random() * hearts.length))];
        el.style.left = `${e.clientX + (Math.random() - 0.5) * 18}px`;
        el.style.top = `${e.clientY + (Math.random() - 0.5) * 12}px`;
        el.style.setProperty('--tx', `${(Math.random() - 0.5) * 34}px`);
        el.style.setProperty('--rot', `${(Math.random() - 0.5) * 40}deg`);
        el.style.fontSize = `${13 + Math.random() * 7}px`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 900);
      }
    }, { passive: true });
  }

  /* =========================================================
     Audio / Vinyl Controller (Safe Fallback if Missing)
     ========================================================= */
  function updateVinylUI(isPlaying) {
    vinylToggle.classList.toggle('is-playing', isPlaying);
    vinylStatus.textContent = isPlaying ? '♪' : '▶';
    vinylToggle.setAttribute(
      'aria-label',
      isPlaying ? 'Pause background music' : 'Play background music'
    );
  }

  bgm.addEventListener('play', () => updateVinylUI(true));
  bgm.addEventListener('pause', () => updateVinylUI(false));
  bgm.addEventListener('error', () => {
    audioAvailable = false;
    vinylToggle.classList.add('is-missing');
    vinylStatus.textContent = '×';
    updateVinylUI(false);
  });

  function tryPlayBgm() {
    if (!audioAvailable) return;
    bgm.volume = 0.65;
    const playPromise = bgm.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay or missing file error handled safely
        updateVinylUI(false);
      });
    }
  }

  vinylToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audioAvailable) {
      showToast('Add ./assets/bgm.mp3 to play our song 🎵');
      return;
    }
    if (bgm.paused) {
      const p = bgm.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          audioAvailable = false;
          vinylToggle.classList.add('is-missing');
          vinylStatus.textContent = '×';
          showToast('Music file not ready yet — add ./assets/bgm.mp3 🎵');
        });
      }
    } else {
      bgm.pause();
    }
  });

  /* =========================================================
     Stage Navigation
     ========================================================= */
  function goToStage(num) {
    // Cleanup runaway "No" button when leaving stage 5
    if (currentStage === 5 && num !== 5) {
      resetRunawayNo();
    }
    // Stop confetti if leaving stage 6
    if (currentStage === 6 && num !== 6) {
      stopConfetti();
    }

    currentStage = num;
    stages.forEach((sec, idx) => {
      sec.classList.toggle('is-active', idx + 1 === num);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (num === 6) {
      startCelebration();
    }
  }

  /* =========================================================
     Stage 1 Handlers
     ========================================================= */
  btnYesMe.addEventListener('click', () => {
    tryPlayBgm();
    goToStage(2);
  });

  btnWrongPerson.addEventListener('click', () => {
    showToast("Stop lying, I know it's you, Baby!");
    btnWrongPerson.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(0)' }
      ],
      { duration: 320, easing: 'ease-out' }
    );
  });

  /* =========================================================
     Stage 2 Handlers
     ========================================================= */
  btnShowPlan.addEventListener('click', () => {
    goToStage(3);
  });

  /* =========================================================
     Stage 3: Agenda Slides
     ========================================================= */
  function initAgendaDots() {
    agendaDotsWrap.innerHTML = '';
    agendaSlides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'progress-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      dot.addEventListener('click', () => showAgendaSlide(idx));
      agendaDotsWrap.appendChild(dot);
    });
  }

  function showAgendaSlide(index) {
    currentSlide = Math.max(0, Math.min(agendaSlides.length - 1, index));

    agendaSlides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentSlide);
    });

    const dots = Array.from(agendaDotsWrap.querySelectorAll('.progress-dot'));
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === currentSlide);
      dot.setAttribute('aria-selected', idx === currentSlide ? 'true' : 'false');
    });

    const pct = ((currentSlide + 1) / agendaSlides.length) * 100;
    agendaProgressFill.style.width = `${pct}%`;
    agendaStepLabel.textContent = `Slide ${currentSlide + 1} of ${agendaSlides.length}`;
    btnPrevSlide.disabled = currentSlide === 0;
    btnPrevSlide.style.opacity = currentSlide === 0 ? '0.45' : '1';
    btnNextSlide.textContent =
      currentSlide === agendaSlides.length - 1 ? 'See the evidence →' : 'Next →';
  }

  btnPrevSlide.addEventListener('click', () => {
    if (currentSlide > 0) showAgendaSlide(currentSlide - 1);
  });

  btnNextSlide.addEventListener('click', () => {
    if (currentSlide < agendaSlides.length - 1) {
      showAgendaSlide(currentSlide + 1);
    } else {
      goToStage(4);
    }
  });

  /* =========================================================
     Stage 4: Polaroid Photo Stack (7 Photos + Pastel Fallback)
     ========================================================= */
  function createFallbackEl(photo) {
    const fallback = document.createElement('div');
    fallback.className = 'polaroid-fallback';
    fallback.style.background = photo.bg;

    const emoji = document.createElement('span');
    emoji.className = 'fallback-emoji';
    emoji.textContent = photo.emoji;

    const title = document.createElement('p');
    title.className = 'fallback-title';
    title.textContent = `${photo.tag} Coming Soon`;

    const note = document.createElement('p');
    note.className = 'fallback-note';
    note.textContent = `Drop ${photo.src.replace('./', '')} in the assets folder 💕`;

    fallback.append(emoji, title, note);
    return fallback;
  }

  function updateStackTransforms() {
    const cards = Array.from(polaroidStack.querySelectorAll('.polaroid:not(.is-flung-left):not(.is-flung-right)'));
    const total = PHOTOS.length;

    if (cards.length === 0) {
      polaroidStack.hidden = true;
      stackEmpty.hidden = false;
      stackCounter.textContent = `${total} / ${total} viewed`;
      return;
    }

    polaroidStack.hidden = false;
    stackEmpty.hidden = true;
    stackCounter.textContent = `${topPhotoIndex + 1} / ${total}`;

    cards.forEach((card, stackPos) => {
      const rot = stackPos === 0 ? -1.5 : (stackPos % 2 === 0 ? -3.5 : 3.5);
      const scale = Math.max(0.88, 1 - stackPos * 0.04);
      const translateY = stackPos * 6;
      const opacity = stackPos > 3 ? 0 : 1;

      card.style.zIndex = String(total - stackPos);
      card.style.transform = `translateY(${translateY}px) scale(${scale}) rotate(${rot}deg)`;
      card.style.opacity = String(opacity);
      card.style.pointerEvents = stackPos === 0 ? 'auto' : 'none';
    });
  }

  function flingCard(card, direction = 'right') {
    if (!card || card.dataset.flung === 'true') return;
    card.dataset.flung = 'true';
    card.classList.add(direction === 'left' ? 'is-flung-left' : 'is-flung-right');
    topPhotoIndex = Math.min(PHOTOS.length, topPhotoIndex + 1);

    setTimeout(() => {
      card.remove();
      updateStackTransforms();
    }, 300);

    // Immediately promote next card smoothly
    const nextCards = Array.from(polaroidStack.querySelectorAll('.polaroid:not([data-flung="true"])'));
    if (nextCards.length === 0) {
      stackCounter.textContent = `${PHOTOS.length} / ${PHOTOS.length} viewed`;
    } else {
      stackCounter.textContent = `${Math.min(topPhotoIndex + 1, PHOTOS.length)} / ${PHOTOS.length}`;
      nextCards.forEach((c, pos) => {
        const rot = pos === 0 ? -1.5 : (pos % 2 === 0 ? -3.5 : 3.5);
        const scale = Math.max(0.88, 1 - pos * 0.04);
        const y = pos * 6;
        c.style.zIndex = String(PHOTOS.length - pos);
        c.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rot}deg)`;
        c.style.opacity = pos > 3 ? '0' : '1';
        c.style.pointerEvents = pos === 0 ? 'auto' : 'none';
      });
    }
  }

  function attachSwipeHandlers(card) {
    let startX = 0;
    let deltaX = 0;
    let dragging = false;

    card.addEventListener('pointerdown', (e) => {
      if (card.dataset.flung === 'true') return;
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      card.classList.add('is-swiping');
      if (card.setPointerCapture) {
        try { card.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
      }
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      const rot = deltaX * 0.06;
      card.style.transform = `translateX(${deltaX}px) rotate(${rot}deg)`;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('is-swiping');

      // Tap (small move) or swipe past threshold flings the Polaroid away
      if (Math.abs(deltaX) < 12) {
        const dir = Math.random() > 0.5 ? 'right' : 'left';
        flingCard(card, dir);
      } else if (deltaX > 70) {
        flingCard(card, 'right');
      } else if (deltaX < -70) {
        flingCard(card, 'left');
      } else {
        card.style.transform = 'translateY(0px) scale(1) rotate(-1.5deg)';
      }
    };

    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
  }

  function renderPolaroidStack() {
    polaroidStack.innerHTML = '';
    polaroidStack.hidden = false;
    topPhotoIndex = 0;
    stackEmpty.hidden = true;

    PHOTOS.forEach((photo) => {
      const card = document.createElement('div');
      card.className = 'polaroid';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${photo.tag}: ${photo.caption}. Tap or swipe to view next.`);

      const photoWrap = document.createElement('div');
      photoWrap.className = 'polaroid-photo-wrap';

      const img = document.createElement('img');
      img.className = 'polaroid-img';
      img.src = photo.src;
      img.alt = `${photo.tag} — ${photo.caption}`;
      img.draggable = false;

      // Graceful onerror pastel fallback card
      img.onerror = () => {
        img.onerror = null;
        photoWrap.innerHTML = '';
        photoWrap.appendChild(createFallbackEl(photo));
      };

      photoWrap.appendChild(img);

      const tag = document.createElement('span');
      tag.className = 'polaroid-tag';
      tag.textContent = photo.tag;

      const caption = document.createElement('p');
      caption.className = 'polaroid-caption';
      caption.textContent = photo.caption;

      card.append(photoWrap, tag, caption);
      attachSwipeHandlers(card);

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flingCard(card, 'right');
        }
      });

      polaroidStack.appendChild(card);
    });

    updateStackTransforms();
  }

  btnReplayStack.addEventListener('click', () => {
    renderPolaroidStack();
  });

  btnLastQuestion.addEventListener('click', () => {
    goToStage(5);
  });

  /* =========================================================
     Stage 5: Runaway "No" Button
     ========================================================= */
  function rectanglesOverlap(a, b, pad = 16) {
    return !(
      a.right + pad < b.left ||
      a.left - pad > b.right ||
      a.bottom + pad < b.top ||
      a.top - pad > b.bottom
    );
  }

  function dodgeNoButton() {
    const now = Date.now();
    if (now - lastNoDodgeTime < 140) return;
    lastNoDodgeTime = now;

    // Measure starting position BEFORE turning fixed so first dodge glides smoothly
    const startRect = btnNo.getBoundingClientRect();

    // Cycle exact 4 messages in order
    const msg = NO_MESSAGES[noDodgeCount % NO_MESSAGES.length];
    noDodgeCount += 1;
    btnNo.textContent = msg;

    // Slightly increase YES button scale (capped safely)
    yesScale = Math.min(1.42, yesScale + 0.085);
    btnYesForever.style.transform = `scale(${yesScale.toFixed(3)})`;

    if (noDodgeCount >= 4) {
      proposalNote.textContent = "Just press YES already, my Baby 🥺❤️";
    } else if (noDodgeCount >= 2) {
      proposalNote.textContent = "Nice try, Honey! That button doesn't want to cooperate either 😌";
    }

    // Reparent to document.body while runaway so position: fixed is always viewport-relative
    if (!btnNo.classList.contains('is-runaway')) {
      btnNo.style.left = `${Math.round(startRect.left)}px`;
      btnNo.style.top = `${Math.round(startRect.top)}px`;
      document.body.appendChild(btnNo);
      btnNo.classList.add('is-runaway');
      // Force layout so the browser transitions from the starting coordinates
      void btnNo.offsetWidth;
    }

    // Compute YES button's FINAL scaled bounding box (not mid-transition!)
    const rawYesRect = btnYesForever.getBoundingClientRect();
    const baseYesW = btnYesForever.offsetWidth;
    const baseYesH = btnYesForever.offsetHeight;
    const targetYesW = baseYesW * yesScale;
    const targetYesH = baseYesH * yesScale;
    const yesCenterX = rawYesRect.left + rawYesRect.width / 2;
    const yesCenterY = rawYesRect.top + rawYesRect.height / 2;
    const yesRect = {
      left: yesCenterX - targetYesW / 2,
      top: yesCenterY - targetYesH / 2,
      right: yesCenterX + targetYesW / 2,
      bottom: yesCenterY + targetYesH / 2
    };

    // Measure after text change
    const noRect = btnNo.getBoundingClientRect();
    const vinylRect = vinylToggle.getBoundingClientRect();
    const margin = 16;

    const maxLeft = Math.max(margin, window.innerWidth - noRect.width - margin);
    const minTop = margin + 62;
    const maxTop = Math.max(minTop, window.innerHeight - noRect.height - margin);

    let chosenLeft = margin;
    let chosenTop = maxTop;

    for (let attempt = 0; attempt < 60; attempt += 1) {
      const candidateLeft = margin + Math.random() * Math.max(0, maxLeft - margin);
      const candidateTop = minTop + Math.random() * Math.max(0, maxTop - minTop);
      const candidateRect = {
        left: candidateLeft,
        top: candidateTop,
        right: candidateLeft + noRect.width,
        bottom: candidateTop + noRect.height
      };

      const hitsYes = rectanglesOverlap(candidateRect, yesRect, 26);
      const hitsVinyl = rectanglesOverlap(candidateRect, vinylRect, 14);

      if (!hitsYes && !hitsVinyl) {
        chosenLeft = candidateLeft;
        chosenTop = candidateTop;
        break;
      }
    }

    // Final safety clamp strictly inside visible viewport
    chosenLeft = Math.max(margin, Math.min(maxLeft, chosenLeft));
    chosenTop = Math.max(margin, Math.min(maxTop, chosenTop));

    btnNo.style.left = `${Math.round(chosenLeft)}px`;
    btnNo.style.top = `${Math.round(chosenTop)}px`;
  }

  function resetRunawayNo() {
    noDodgeCount = 0;
    yesScale = 1;
    btnNo.classList.remove('is-runaway');
    btnNo.style.left = '';
    btnNo.style.top = '';
    btnNo.textContent = 'No';
    if (btnNo.parentNode !== proposalButtons) {
      proposalButtons.appendChild(btnNo);
    }
    btnYesForever.style.transform = 'scale(1)';
    proposalNote.textContent = "Choose wisely, Baby... there's only one right answer 😌";
  }

  // Hover dodge for desktop mouse users
  btnNo.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      dodgeNoButton();
    }
  });

  // Tap/click dodge for mobile & keyboard/click users
  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeNoButton();
  });

  btnYesForever.addEventListener('click', () => {
    resetRunawayNo();
    tryPlayBgm();
    goToStage(6);
  });

  /* =========================================================
     Stage 6: Celebration (Vanilla JS Canvas Confetti + Typing + Receipt)
     ========================================================= */
  function setReceiptDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    receiptDateEl.textContent = formatted;
  }

  function startTypingLine() {
    clearInterval(typingTimer);
    typingTextEl.textContent = '';
    typingCursorEl.classList.remove('is-done');
    let i = 0;

    typingTimer = setInterval(() => {
      if (i < CLOSING_LINE.length) {
        typingTextEl.textContent += CLOSING_LINE.charAt(i);
        i += 1;
      } else {
        clearInterval(typingTimer);
        typingCursorEl.classList.add('is-done');
      }
    }, 32);
  }

  function drawHeartPath(ctx, x, y, size) {
    ctx.beginPath();
    const top = size * 0.3;
    ctx.moveTo(x, y + top);
    ctx.bezierCurveTo(x, y, x - size, y, x - size, y + top);
    ctx.bezierCurveTo(x - size, y + (size + top) / 1.6, x, y + size * 1.15, x, y + size * 1.4);
    ctx.bezierCurveTo(x, y + size * 1.15, x + size, y + (size + top) / 1.6, x + size, y + top);
    ctx.bezierCurveTo(x + size, y, x, y, x, y + top);
    ctx.closePath();
    ctx.fill();
  }

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function spawnConfettiBurst(count = 115) {
    const colors = ['#FF4D6D', '#FF8FA3', '#FB7185', '#F59E0B', '#FBBF24', '#FDE68A', '#9D174D', '#FFFFFF'];
    const w = confettiCanvas.width;
    const h = confettiCanvas.height;

    for (let i = 0; i < count; i += 1) {
      const fromCenter = i < count * 0.6;
      const isHeart = Math.random() < 0.32;
      confettiParticles.push({
        x: fromCenter ? w * 0.5 + (Math.random() - 0.5) * 90 : Math.random() * w,
        y: fromCenter ? h * 0.38 : -20 - Math.random() * h * 0.3,
        vx: fromCenter ? (Math.random() - 0.5) * 11 : (Math.random() - 0.5) * 2.5,
        vy: fromCenter ? -4 - Math.random() * 8 : 2 + Math.random() * 3.5,
        size: isHeart ? 5 + Math.random() * 5 : 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        gravity: 0.14 + Math.random() * 0.08,
        shape: isHeart ? 'heart' : (Math.random() < 0.5 ? 'rect' : 'circle'),
        alpha: 1,
        life: 0,
        maxLife: 240 + Math.random() * 140
      });
    }
  }

  function animateConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    const w = confettiCanvas.width;
    const h = confettiCanvas.height;
    ctx.clearRect(0, 0, w, h);

    confettiParticles = confettiParticles.filter((p) => {
      p.life += 1;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.vx *= 0.99;

      if (p.life > p.maxLife * 0.72) {
        p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28));
      }

      if (p.y > h + 40 || p.alpha <= 0) return false;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'heart') {
        drawHeartPath(ctx, 0, -p.size * 0.6, p.size);
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      }

      ctx.restore();
      return true;
    });

    if (currentStage === 6 && confettiParticles.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else if (currentStage === 6) {
      // Gentle recurring trickle of floating rose/gold sparkles
      spawnConfettiBurst(18);
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      ctx.clearRect(0, 0, w, h);
    }
  }

  function startCelebration() {
    resizeCanvas();
    setReceiptDate();
    startTypingLine();
    confettiParticles = [];
    spawnConfettiBurst(130);
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    confettiRaf = requestAnimationFrame(animateConfetti);
  }

  function stopConfetti() {
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    clearInterval(typingTimer);
    confettiParticles = [];
    const ctx = confettiCanvas.getContext('2d');
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  btnReplayAll.addEventListener('click', () => {
    stopConfetti();
    resetRunawayNo();
    showAgendaSlide(0);
    renderPolaroidStack();
    goToStage(1);
  });

  window.addEventListener('resize', () => {
    if (currentStage === 6) {
      resizeCanvas();
    }
  });

  /* =========================================================
     Init
     ========================================================= */
  initBgDecor();
  initHeartTrail();
  initAgendaDots();
  showAgendaSlide(0);
  renderPolaroidStack();
  setReceiptDate();
})();
