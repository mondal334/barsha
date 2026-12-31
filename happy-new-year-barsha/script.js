/* ============================================================
   HAPPY NEW YEAR BARSHA — Interactive Cinema Engine
   - Full-screen Canvas sparkles, drifting confetti & bursts
   - Real-time January 1st countdown with midnight celebration
   - Smooth cross-fade hero & Moments story reel
   - Gentle scroll parallax & IntersectionObserver reveals
   - Lightbox gallery + dynamic local photo placeholder upload
   - Music player with placeholders, MP3 upload & soft Web Audio chimes
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     PHOTO DATA (shared by Moments reel & Gallery Lightbox)
     ------------------------------------------------------------ */
  const photos = [
    {
      src: 'assets/couple-evening.jpg',
      bg: 'assets/couple-evening.jpg',
      title: 'Evening Lights',
      bn: 'সন্ধ্যের নরম আলোয় তোমার পাশে থাকার শান্তি।',
      isCover: true,
      objectPosition: 'center 26%',
      alt: 'Barsha and her partner smiling together in soft evening bokeh lights',
    },
    {
      src: 'assets/barsha-archway.jpg',
      bg: 'assets/barsha-archway.jpg',
      title: 'Quiet Grace',
      bn: 'পাথরের খিলানের নিচে এক টুকরো সহজ হাসি।',
      isCover: false,
      objectPosition: 'center 20%',
      alt: 'Barsha smiling softly in a red kurta by a stone archway',
    },
    {
      src: 'assets/couple-fairylights.png',
      bg: 'assets/couple-fairylights-wide.jpg',
      title: 'Under Fairy Lights',
      bn: 'আলোর নিচে আমাদের চেনা, উষ্ণ একটা মুহূর্ত।',
      isCover: false,
      objectPosition: 'center center',
      alt: 'Close-up selfie under warm golden string lights',
    },
    {
      src: 'assets/barsha-sunlight-smile.jpg',
      bg: 'assets/barsha-sunlight-smile.jpg',
      title: 'Warm Sunshine',
      bn: 'মিষ্টি রোদে তোমার ওই মন ভালো করা হাসি।',
      isCover: false,
      objectPosition: 'center 15%',
      alt: 'Barsha smiling warmly outdoors in a navy kurta and red trousers',
    },
    {
      src: 'assets/barsha-sunlight-side.jpg',
      bg: 'assets/barsha-sunlight-side.jpg',
      title: 'Golden Afternoon',
      bn: 'শীতের বিকেলে শান্ত, নরম আলোয়।',
      isCover: false,
      objectPosition: 'center 15%',
      alt: 'Barsha looking aside gently outdoors in winter sunlight',
    },
  ];

  /* ------------------------------------------------------------
     1. NAVIGATION & MOBILE MENU
     ------------------------------------------------------------ */
  const siteNav = document.getElementById('siteNav');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  navToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ------------------------------------------------------------
     2. SCROLL REVEALS, PROGRESS BAR & GENTLE PARALLAX
     ------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  let latestScrollY = window.scrollY;
  let tickingScroll = false;

  function updateScrollEffects() {
    const scrollY = latestScrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${progress}%`;
    }

    siteNav?.classList.toggle('scrolled', scrollY > 40);

    // Highlight active section link
    let activeId = '';
    const mid = scrollY + window.innerHeight * 0.35;
    sections.forEach((sec) => {
      if (sec.offsetTop <= mid) activeId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });

    // Gentle GPU-composited parallax
    if (!prefersReducedMotion) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0');
        if (!speed) return;
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
        const isFixedBg = el.classList.contains('bokeh');
        const shift = isFixedBg ? scrollY * speed * 0.25 : centerOffset * speed * -0.35;
        el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      });
    }

    tickingScroll = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      latestScrollY = window.scrollY;
      if (!tickingScroll) {
        requestAnimationFrame(updateScrollEffects);
        tickingScroll = true;
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  /* ------------------------------------------------------------
     3. FULL-SCREEN CANVAS: SPARKLES, SUBTLE CONFETTI & BURSTS
     ------------------------------------------------------------ */
  const canvas = document.getElementById('fxCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  const sparkles = [];
  const confetti = [];
  const bursts = [];
  const palette = ['#f7e0b0', '#ecc984', '#fff6e6', '#d8969f', '#e7b59e'];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function createSparkle(randomY = true) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 16,
      radius: 0.7 + Math.random() * 2.1,
      alpha: 0.12 + Math.random() * 0.55,
      twinkleSpeed: 0.008 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.12 + Math.random() * 0.32),
      color: palette[Math.floor(Math.random() * palette.length)],
      isStar: Math.random() < 0.28,
    };
  }

  function createConfettiPiece(randomY = true, boost = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 40,
      w: 4 + Math.random() * 5,
      h: 7 + Math.random() * 8,
      vx: (Math.random() - 0.5) * (boost ? 1.8 : 0.65),
      vy: boost ? 1.8 + Math.random() * 2.4 : 0.45 + Math.random() * 0.85,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.05,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      alpha: boost ? 0.85 : 0.22 + Math.random() * 0.28,
      color: palette[Math.floor(Math.random() * palette.length)],
      life: boost ? 1 : Infinity,
      decay: boost ? 0.0028 + Math.random() * 0.002 : 0,
    };
  }

  const sparkleCount = prefersReducedMotion ? 16 : Math.min(72, Math.floor((window.innerWidth * window.innerHeight) / 18000));
  const ambientConfettiCount = prefersReducedMotion ? 0 : Math.min(18, Math.floor(window.innerWidth / 90));

  for (let i = 0; i < sparkleCount; i++) sparkles.push(createSparkle(true));
  for (let i = 0; i < ambientConfettiCount; i++) confetti.push(createConfettiPiece(true, false));

  let pointerX = width * 0.5;
  let pointerY = height * 0.5;
  window.addEventListener(
    'pointermove',
    (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    },
    { passive: true }
  );

  function triggerCelebrationBurst(originX = width * 0.5, originY = height * 0.38, count = 65) {
    if (prefersReducedMotion) return;

    // Radial champagne sparkles
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5.8;
      bursts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        gravity: 0.065 + Math.random() * 0.04,
        radius: 1.8 + Math.random() * 2.8,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        isRibbon: Math.random() < 0.42,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.2,
      });
    }

    // Extra falling petals from top
    for (let i = 0; i < 24; i++) {
      confetti.push(createConfettiPiece(false, true));
    }
  }

  function triggerGrandMidnightBurst() {
    triggerCelebrationBurst(width * 0.5, height * 0.34, 80);
    setTimeout(() => triggerCelebrationBurst(width * 0.28, height * 0.42, 55), 380);
    setTimeout(() => triggerCelebrationBurst(width * 0.72, height * 0.38, 55), 760);
  }

  function drawStar(x, y, r, alpha, color) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.1);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r * 2.1, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 2.1);
    ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 2.1, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 2.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderCanvas() {
    ctx.clearRect(0, 0, width, height);

    // Subtle pointer drift offset
    const offsetX = (pointerX - width * 0.5) * -0.008;

    // 1. Twinkling ambient sparkles
    for (let i = 0; i < sparkles.length; i++) {
      const s = sparkles[i];
      s.phase += s.twinkleSpeed;
      s.x += s.vx;
      s.y += s.vy;

      if (s.y < -18 || s.x < -18 || s.x > width + 18) {
        sparkles[i] = createSparkle(false);
        continue;
      }

      const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
      const drawAlpha = s.alpha * twinkle;
      const sx = s.x + offsetX * s.radius;

      if (s.isStar) {
        drawStar(sx, s.y, s.radius, drawAlpha, s.color);
      } else {
        ctx.save();
        ctx.globalAlpha = drawAlpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(sx, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Subtle floating champagne confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.swayPhase += c.swaySpeed;
      c.x += c.vx + Math.sin(c.swayPhase) * 0.35;
      c.y += c.vy;
      c.rot += c.vRot;

      if (c.life !== Infinity) {
        c.life -= c.decay;
        if (c.life <= 0) {
          confetti.splice(i, 1);
          continue;
        }
      }

      if (c.y > height + 30) {
        if (c.life === Infinity) {
          confetti[i] = createConfettiPiece(false, false);
        } else {
          confetti.splice(i, 1);
        }
        continue;
      }

      ctx.save();
      ctx.globalAlpha = c.alpha * (c.life === Infinity ? 1 : c.life);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * 0.46);
      ctx.restore();
    }

    // 3. Interactive celebration bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += b.gravity;
      b.vx *= 0.99;
      b.alpha -= b.decay;
      b.rot += b.vRot;

      if (b.alpha <= 0) {
        bursts.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = b.color;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      if (b.isRibbon) {
        ctx.fillRect(-b.radius * 1.4, -b.radius * 0.45, b.radius * 2.8, b.radius * 0.9);
      } else {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(renderCanvas);
  }
  requestAnimationFrame(renderCanvas);

  // Celebrate buttons
  const celebrateTriggers = [
    document.getElementById('navCelebrateBtn'),
    document.getElementById('heroCelebrateBtn'),
    document.getElementById('mobileCelebrateBtn'),
    document.getElementById('footerCelebrateBtn'),
  ];
  celebrateTriggers.forEach((btn) => {
    btn?.addEventListener('click', (e) => {
      closeMobileMenu();
      const rect = e.currentTarget.getBoundingClientRect();
      triggerCelebrationBurst(rect.left + rect.width / 2, Math.max(120, rect.top), 56);
    });
  });

  /* ------------------------------------------------------------
     4. HERO CROSS-FADE SLIDESHOW
     ------------------------------------------------------------ */
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroIndicators = document.getElementById('heroIndicators');
  let heroIndex = 0;
  let heroTimer = null;

  if (heroSlides.length > 0 && heroIndicators) {
    heroSlides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `hero-dot${idx === 0 ? ' is-active' : ''}`;
      dot.setAttribute('aria-label', `Show hero photo ${idx + 1}`);
      dot.addEventListener('click', () => {
        setHeroSlide(idx);
        restartHeroTimer();
      });
      heroIndicators.appendChild(dot);
    });
  }

  function setHeroSlide(idx) {
    heroIndex = (idx + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === heroIndex));
    heroIndicators?.querySelectorAll('.hero-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === heroIndex);
    });
  }

  function restartHeroTimer() {
    clearInterval(heroTimer);
    if (!prefersReducedMotion) {
      heroTimer = setInterval(() => setHeroSlide(heroIndex + 1), 6200);
    }
  }
  restartHeroTimer();

  /* ------------------------------------------------------------
     5. REAL-TIME COUNTDOWN TO JANUARY 1ST
     ------------------------------------------------------------ */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownGrid = document.getElementById('countdownGrid');
  const midnightBanner = document.getElementById('midnightBanner');
  const targetDateText = document.getElementById('targetDateText');
  const navYear = document.getElementById('navYear');
  const welcomeYear = document.getElementById('welcomeYear');
  const countdownTitle = document.getElementById('countdownTitle');
  const previewMidnightBtn = document.getElementById('previewMidnightBtn');
  const replayCelebrationBtn = document.getElementById('replayCelebrationBtn');
  const backToCountdownBtn = document.getElementById('backToCountdownBtn');

  let previewingMidnight = false;
  let midnightTriggeredForYear = null;

  function getTargetNewYear() {
    const now = new Date();
    // Always target the upcoming January 1st 00:00:00 local time
    const nextYear = now.getFullYear() + 1;
    return {
      year: nextYear,
      date: new Date(nextYear, 0, 1, 0, 0, 0, 0),
    };
  }

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function setDigit(el, value) {
    const formatted = pad(value);
    if (el && el.textContent !== formatted) {
      el.textContent = formatted;
      el.classList.remove('tick');
      // Force reflow for subtle tick animation
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }

  function showMidnightMode(year, isReal = false) {
    countdownGrid.hidden = true;
    midnightBanner.hidden = false;
    welcomeYear.textContent = String(year);
    countdownTitle.textContent = `Happy New Year ${year}`;
    previewMidnightBtn.hidden = true;
    if (isReal && midnightTriggeredForYear !== year) {
      midnightTriggeredForYear = year;
      triggerGrandMidnightBurst();
    }
  }

  function showCountdownMode() {
    previewingMidnight = false;
    countdownGrid.hidden = false;
    midnightBanner.hidden = true;
    countdownTitle.textContent = 'Until January 1st';
    previewMidnightBtn.hidden = false;
  }

  function updateCountdown() {
    const now = new Date();
    const { year, date: target } = getTargetNewYear();

    // Update year labels cleanly
    const isJanFirstMorning = now.getMonth() === 0 && now.getDate() === 1;
    const displayYear = isJanFirstMorning ? now.getFullYear() : year;
    if (navYear) navYear.textContent = String(displayYear);
    if (targetDateText) {
      targetDateText.textContent = isJanFirstMorning
        ? `Celebration · January 1, ${now.getFullYear()}`
        : `Target · January 1, ${year} · 00:00`;
    }

    if (previewingMidnight) return;

    // On January 1st itself, stay in celebratory mode automatically
    if (isJanFirstMorning) {
      showMidnightMode(now.getFullYear(), true);
      return;
    }

    const diffMs = Math.max(0, target.getTime() - now.getTime());
    if (diffMs === 0) {
      showMidnightMode(year, true);
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setDigit(cdDays, days);
    setDigit(cdHours, hours);
    setDigit(cdMinutes, minutes);
    setDigit(cdSeconds, seconds);
  }

  previewMidnightBtn?.addEventListener('click', () => {
    const { year } = getTargetNewYear();
    previewingMidnight = true;
    showMidnightMode(year, false);
    triggerGrandMidnightBurst();
  });

  replayCelebrationBtn?.addEventListener('click', () => {
    triggerGrandMidnightBurst();
  });

  backToCountdownBtn?.addEventListener('click', () => {
    showCountdownMode();
    updateCountdown();
  });

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------
     6. CINEMATIC MOMENTS CROSS-FADE REEL
     ------------------------------------------------------------ */
  const reelStage = document.getElementById('reelStage');
  const reelIndexEl = document.getElementById('reelIndex');
  const reelCaptionTitle = document.getElementById('reelCaptionTitle');
  const reelCaptionBn = document.getElementById('reelCaptionBn');
  const reelDots = document.getElementById('reelDots');
  const reelPrevBtn = document.getElementById('reelPrevBtn');
  const reelNextBtn = document.getElementById('reelNextBtn');
  const reelPlayToggle = document.getElementById('reelPlayToggle');
  const reelPauseIcon = document.getElementById('reelPauseIcon');
  const reelPlayIcon = document.getElementById('reelPlayIcon');
  const reelProgressFill = document.getElementById('reelProgressFill');

  const REEL_DURATION = 5200;
  let reelCurrent = 0;
  let reelPlaying = !prefersReducedMotion;
  let reelStartTime = performance.now();

  function buildReelSlides() {
    if (!reelStage || !reelDots) return;
    reelStage.innerHTML = '';
    reelDots.innerHTML = '';

    photos.forEach((photo, idx) => {
      const slide = document.createElement('div');
      slide.className = `reel-slide${idx === 0 ? ' is-active' : ''}`;

      const bg = document.createElement('div');
      bg.className = 'reel-slide-bg';
      bg.style.backgroundImage = `url('${photo.bg}')`;

      const img = document.createElement('img');
      img.className = `reel-slide-img${photo.isCover ? ' is-cover' : ''}`;
      img.src = photo.src;
      img.alt = photo.alt;
      if (photo.objectPosition) img.style.objectPosition = photo.objectPosition;

      slide.appendChild(bg);
      slide.appendChild(img);
      reelStage.appendChild(slide);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `reel-dot${idx === 0 ? ' is-active' : ''}`;
      dot.setAttribute('aria-label', `View slide ${idx + 1}`);
      dot.addEventListener('click', () => goToReelSlide(idx));
      reelDots.appendChild(dot);
    });
  }

  function goToReelSlide(idx) {
    reelCurrent = (idx + photos.length) % photos.length;
    const slides = reelStage?.querySelectorAll('.reel-slide') || [];
    const dots = reelDots?.querySelectorAll('.reel-dot') || [];

    slides.forEach((s, i) => s.classList.toggle('is-active', i === reelCurrent));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === reelCurrent));

    const item = photos[reelCurrent];
    if (reelIndexEl) reelIndexEl.textContent = `${pad(reelCurrent + 1)} / ${pad(photos.length)}`;
    if (reelCaptionTitle) reelCaptionTitle.textContent = item.title;
    if (reelCaptionBn) reelCaptionBn.textContent = item.bn;

    reelStartTime = performance.now();
    if (reelProgressFill) reelProgressFill.style.width = '0%';
  }

  function tickReelProgress(now) {
    if (reelPlaying) {
      const elapsed = now - reelStartTime;
      const pct = Math.min(100, (elapsed / REEL_DURATION) * 100);
      if (reelProgressFill) reelProgressFill.style.width = `${pct}%`;
      if (elapsed >= REEL_DURATION) {
        goToReelSlide(reelCurrent + 1);
      }
    }
    requestAnimationFrame(tickReelProgress);
  }

  reelPrevBtn?.addEventListener('click', () => goToReelSlide(reelCurrent - 1));
  reelNextBtn?.addEventListener('click', () => goToReelSlide(reelCurrent + 1));

  reelPlayToggle?.addEventListener('click', () => {
    reelPlaying = !reelPlaying;
    reelPauseIcon.hidden = !reelPlaying;
    reelPlayIcon.hidden = reelPlaying;
    reelPlayToggle.setAttribute('aria-label', reelPlaying ? 'Pause slideshow' : 'Play slideshow');
    if (reelPlaying) reelStartTime = performance.now();
  });

  buildReelSlides();
  if (!reelPlaying && reelPauseIcon && reelPlayIcon) {
    reelPauseIcon.hidden = true;
    reelPlayIcon.hidden = false;
  }
  requestAnimationFrame(tickReelProgress);

  /* ------------------------------------------------------------
     7. GALLERY LIGHTBOX & LOCAL PHOTO PLACEHOLDER UPLOAD
     ------------------------------------------------------------ */
  const galleryGrid = document.getElementById('galleryGrid');
  const addMemoryCard = document.getElementById('addMemoryCard');
  const photoUploadInput = document.getElementById('photoUploadInput');
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let lightboxIndex = 0;

  function openLightbox(idx) {
    lightboxIndex = (idx + photos.length) % photos.length;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    const item = photos[lightboxIndex];
    lightboxImg.style.opacity = '0';
    setTimeout(() => {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      lightboxCount.textContent = `${lightboxIndex + 1} / ${photos.length}`;
      lightboxTitle.textContent = item.title;
      lightboxSub.textContent = item.bn;
      lightboxImg.style.opacity = '1';
    }, 120);
  }

  galleryGrid?.addEventListener('click', (e) => {
    const trigger = e.target.closest('.gallery-trigger');
    if (!trigger) return;
    const figure = trigger.closest('[data-index]');
    if (!figure) return;
    openLightbox(parseInt(figure.dataset.index, 10));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex - 1 + photos.length) % photos.length;
    updateLightbox();
  });
  lightboxNext?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex + 1) % photos.length;
    updateLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') {
      lightboxIndex = (lightboxIndex - 1 + photos.length) % photos.length;
      updateLightbox();
    }
    if (e.key === 'ArrowRight') {
      lightboxIndex = (lightboxIndex + 1) % photos.length;
      updateLightbox();
    }
  });

  // Allow adding new placeholder photos for the session
  photoUploadInput?.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      const newIndex = photos.length;
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      photos.push({
        src: url,
        bg: url,
        title: cleanName || 'New Memory',
        bn: 'নতুন যোগ করা প্রিয় মুহূর্ত।',
        isCover: false,
        objectPosition: 'center center',
        alt: cleanName || 'Uploaded memory photo',
      });

      const fig = document.createElement('figure');
      fig.className = 'gallery-item reveal in-view';
      fig.dataset.index = String(newIndex);
      fig.innerHTML = `
        <button type="button" class="gallery-trigger" aria-label="Open ${cleanName}">
          <img src="${url}" alt="${cleanName}" />
          <figcaption class="gallery-overlay">
            <span class="gallery-caption-title">${cleanName}</span>
            <span class="gallery-caption-sub" lang="bn">নতুন যোগ করা মুহূর্ত</span>
          </figcaption>
        </button>
      `;
      galleryGrid.insertBefore(fig, addMemoryCard);
    });

    if (files.length > 0) {
      buildReelSlides();
      goToReelSlide(reelCurrent);
      triggerCelebrationBurst(window.innerWidth / 2, window.innerHeight * 0.65, 36);
    }
    photoUploadInput.value = '';
  });

  /* ------------------------------------------------------------
     8. MUSIC PLAYER WITH PLACEHOLDERS, MP3 UPLOAD & AMBIENT CHIMES
     ------------------------------------------------------------
     To use your own permanent MP3 files, drop them into a `music/`
     folder and set `src: 'music/your-song.mp3'` below!
     ------------------------------------------------------------ */
  const tracks = [
    {
      title: 'For Barsha · ঠিক এমন এভাবে',
      artist: 'Our song for this New Year · Loops softly',
      durationLabel: '0:22',
      cover: 'assets/couple-evening.jpg',
      src: 'music/our-song.mp3',
      loop: true,
      chimePreset: null,
    },
    {
      title: 'Soft Rain & Piano (Placeholder)',
      artist: 'Drop an MP3 in music/ or upload below',
      durationLabel: '∞',
      cover: 'assets/barsha-archway.jpg',
      src: null, // e.g. 'music/soft-piano.mp3'
      loop: false,
      chimePreset: [293.66, 349.23, 440.0, 523.25, 587.33], // Dm7 warm calm
    },
    {
      title: 'Late Night Lights (Placeholder)',
      artist: 'A quiet melody for midnight',
      durationLabel: '∞',
      cover: 'assets/couple-fairylights-wide.jpg',
      src: null, // e.g. 'music/midnight-lights.mp3'
      loop: false,
      chimePreset: [220.0, 261.63, 329.63, 392.0, 440.0], // Am7 mellow lullaby
    },
  ];

  const audioEl = document.getElementById('audioEl');
  const vinylDisc = document.getElementById('vinylDisc');
  const eqBars = document.getElementById('eqBars');
  const musicCoverArt = document.getElementById('musicCoverArt');
  const playerBadge = document.getElementById('playerBadge');
  const trackTitleEl = document.getElementById('trackTitle');
  const trackArtistEl = document.getElementById('trackArtist');
  const audioCurrent = document.getElementById('audioCurrent');
  const audioDuration = document.getElementById('audioDuration');
  const audioSeek = document.getElementById('audioSeek');
  const audioVolume = document.getElementById('audioVolume');
  const musicPlayBtn = document.getElementById('musicPlayBtn');
  const musicPlayIcon = document.getElementById('musicPlayIcon');
  const musicPauseIcon = document.getElementById('musicPauseIcon');
  const musicPrevBtn = document.getElementById('musicPrevBtn');
  const musicNextBtn = document.getElementById('musicNextBtn');
  const playlistEl = document.getElementById('playlist');
  const audioUploadInput = document.getElementById('audioUploadInput');
  const navMusicBtn = document.getElementById('navMusicBtn');
  const navMusicLabel = document.getElementById('navMusicLabel');
  const mobileMusicBtn = document.getElementById('mobileMusicBtn');

  let currentTrackIndex = 0;
  let isPlaying = false;

  // Gentle synthesized ambient chime engine for placeholder tracks
  let audioCtx = null;
  let masterGain = null;
  let chimeTimer = null;
  let chimeElapsedTimer = null;
  let chimeSeconds = 0;
  let chimeStep = 0;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return false;
      audioCtx = new AudioContextCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = parseFloat(audioVolume?.value || '0.6') * 0.22;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return true;
  }

  function playSoftNote(freq) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = audioCtx.createGain();
    hGain.gain.value = 0.08;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.45, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    osc.connect(noteGain);
    harmonic.connect(hGain);
    hGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 3.5);
    harmonic.stop(now + 3.5);
  }

  function startAmbientChimes(preset) {
    stopAmbientChimes();
    if (!ensureAudioContext()) return;
    chimeSeconds = 0;
    chimeStep = 0;

    const triggerNext = () => {
      const notes = preset || [261.63, 329.63, 392.0, 493.88];
      const freq = notes[chimeStep % notes.length];
      playSoftNote(freq);
      if (chimeStep % 2 === 0) {
        playSoftNote(notes[0] * 0.5);
      }
      chimeStep += 1 + (Math.random() < 0.25 ? 1 : 0);
    };

    triggerNext();
    chimeTimer = setInterval(triggerNext, 1950);
    chimeElapsedTimer = setInterval(() => {
      chimeSeconds += 1;
      if (audioCurrent) audioCurrent.textContent = formatTime(chimeSeconds);
      if (audioSeek) audioSeek.value = String((chimeSeconds * 2) % 100);
    }, 1000);
  }

  function stopAmbientChimes() {
    clearInterval(chimeTimer);
    clearInterval(chimeElapsedTimer);
    chimeTimer = null;
    chimeElapsedTimer = null;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${pad(s)}`;
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    vinylDisc?.classList.toggle('is-playing', playing);
    eqBars?.classList.toggle('is-playing', playing);
    musicPlayBtn?.classList.toggle('is-playing', playing);
    navMusicBtn?.classList.toggle('is-playing', playing);
    if (navMusicLabel) navMusicLabel.textContent = playing ? 'Playing' : 'Play Song';
    if (mobileMusicBtn) mobileMusicBtn.textContent = playing ? 'Pause Song' : 'Play Song';
    navMusicBtn?.setAttribute('aria-label', playing ? 'Pause song' : 'Play song');
    if (musicPlayIcon) musicPlayIcon.hidden = playing;
    if (musicPauseIcon) musicPauseIcon.hidden = !playing;
    musicPlayBtn?.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }

  function renderPlaylist() {
    if (!playlistEl) return;
    playlistEl.innerHTML = '';
    tracks.forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `playlist-item${idx === currentTrackIndex ? ' is-active' : ''}`;
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = `
        <span class="playlist-item-left">
          <span class="playlist-idx">${pad(idx + 1)}</span>
          <span>
            <span class="playlist-name" style="display:block">${track.title}</span>
            <span class="playlist-sub" style="display:block">${track.artist}</span>
          </span>
        </span>
        <span class="playlist-dur">${track.src ? 'MP3' : track.durationLabel}</span>
      `;
      btn.addEventListener('click', () => {
        loadTrack(idx, true);
      });
      playlistEl.appendChild(btn);
    });
  }

  function loadTrack(idx, autoplay = false) {
    currentTrackIndex = (idx + tracks.length) % tracks.length;
    const track = tracks[currentTrackIndex];

    stopAmbientChimes();
    audioEl.pause();
    audioEl.currentTime = 0;

    if (trackTitleEl) trackTitleEl.textContent = track.title;
    if (trackArtistEl) trackArtistEl.textContent = track.artist;
    if (musicCoverArt) musicCoverArt.src = track.cover;
    if (audioCurrent) audioCurrent.textContent = '0:00';
    if (audioSeek) audioSeek.value = '0';

    if (track.src) {
      playerBadge.textContent = track.loop ? 'Our Song · Loops Softly' : 'Now Playing · Audio Track';
      audioEl.src = track.src;
      audioEl.loop = Boolean(track.loop);
      audioDuration.textContent = track.durationLabel || '--:--';
      audioSeek.disabled = false;
    } else {
      playerBadge.textContent = 'Placeholder · Soft Ambient Chimes';
      audioEl.loop = false;
      audioEl.removeAttribute('src');
      audioDuration.textContent = '∞';
      audioSeek.disabled = false;
    }

    renderPlaylist();
    if (autoplay) {
      playCurrentTrack();
    } else {
      setPlayingUI(false);
    }
  }

  function playCurrentTrack() {
    const track = tracks[currentTrackIndex];
    if (track.src) {
      stopAmbientChimes();
      audioEl.volume = parseFloat(audioVolume?.value || '0.6');
      audioEl.play().then(() => {
        setPlayingUI(true);
      }).catch(() => {
        setPlayingUI(false);
      });
    } else {
      startAmbientChimes(track.chimePreset);
      setPlayingUI(true);
    }
  }

  function pauseCurrentTrack() {
    stopAmbientChimes();
    audioEl.pause();
    setPlayingUI(false);
  }

  musicPlayBtn?.addEventListener('click', () => {
    if (isPlaying) pauseCurrentTrack();
    else playCurrentTrack();
  });

  navMusicBtn?.addEventListener('click', () => {
    if (isPlaying) pauseCurrentTrack();
    else playCurrentTrack();
  });

  mobileMusicBtn?.addEventListener('click', () => {
    if (isPlaying) pauseCurrentTrack();
    else playCurrentTrack();
    closeMobileMenu();
  });

  musicPrevBtn?.addEventListener('click', () => loadTrack(currentTrackIndex - 1, isPlaying));
  musicNextBtn?.addEventListener('click', () => loadTrack(currentTrackIndex + 1, isPlaying));

  audioVolume?.addEventListener('input', () => {
    const val = parseFloat(audioVolume.value);
    audioEl.volume = val;
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(val * 0.22, audioCtx.currentTime, 0.04);
    }
  });

  audioSeek?.addEventListener('input', () => {
    const track = tracks[currentTrackIndex];
    if (track.src && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      audioEl.currentTime = (parseFloat(audioSeek.value) / 100) * audioEl.duration;
    }
  });

  audioEl.addEventListener('loadedmetadata', () => {
    if (audioDuration) audioDuration.textContent = formatTime(audioEl.duration);
  });

  audioEl.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
    if (audioCurrent) audioCurrent.textContent = formatTime(audioEl.currentTime);
    if (audioSeek) audioSeek.value = String((audioEl.currentTime / audioEl.duration) * 100);
  });

  audioEl.addEventListener('ended', () => {
    loadTrack(currentTrackIndex + 1, true);
  });

  // Upload user's own MP3/audio file
  audioUploadInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
    tracks.unshift({
      title: title || 'Custom Song',
      artist: 'Added for Barsha',
      durationLabel: 'MP3',
      cover: 'assets/couple-evening.jpg',
      src: url,
      loop: false,
      chimePreset: null,
    });
    loadTrack(0, true);
    audioUploadInput.value = '';
  });

  loadTrack(0, false);
})();
