(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Navigation: Get In Touch Menu, Mobile Drawer & Active Section State
     ======================================================================== */
  const ctaBtn = document.getElementById('get-in-touch-btn');
  const ctaMenu = document.getElementById('cta-menu');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if (ctaBtn && ctaMenu) {
    ctaBtn.addEventListener('click', () => {
      const isOpen = ctaMenu.classList.toggle('open');
      ctaBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!ctaBtn.contains(e.target) && !ctaMenu.contains(e.target)) {
        ctaMenu.classList.remove('open');
        ctaBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ctaMenu) {
        ctaMenu.classList.remove('open');
        if (ctaBtn) ctaBtn.setAttribute('aria-expanded', 'false');
      }
      if (mobileDrawer) {
        mobileDrawer.classList.remove('open');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // Copy Email Micro-Feedback
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'ajayapplywizz@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyEmailBtn.textContent;
        copyEmailBtn.textContent = 'Copied Email!';
        setTimeout(() => {
          copyEmailBtn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ========================================================================
     2. Typography Splitting: Hero Letter-by-Letter & Section Word-by-Word
     ======================================================================== */
  function splitHeroLetters(el) {
    if (!el || prefersReducedMotion) return;
    let charIdx = 0;
    const nodes = Array.from(el.childNodes);

    nodes.forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE) return;
      const text = node.textContent;
      if (!text || !text.trim()) return;

      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        const wordSpan = document.createElement('span');
        wordSpan.className = 'hero-word';
        for (const ch of token) {
          const span = document.createElement('span');
          span.className = 'hero-char';
          span.style.setProperty('--ci', String(charIdx++));
          span.textContent = ch;
          wordSpan.appendChild(span);
        }
        frag.appendChild(wordSpan);
      });
      el.replaceChild(frag, node);
    });
  }

  function splitSectionWords(el) {
    if (!el || prefersReducedMotion) {
      if (el) el.classList.add('is-visible');
      return;
    }
    let wordIdx = 0;
    const nodes = Array.from(el.childNodes);

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text || !text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const span = document.createElement('span');
          span.className = 'word-span';
          span.style.setProperty('--wi', String(wordIdx++));
          span.textContent = token;
          frag.appendChild(span);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        node.classList.add('word-span');
        node.style.setProperty('--wi', String(wordIdx++));
      }
    });
  }

  splitHeroLetters(document.getElementById('hero-name'));
  document.querySelectorAll('.section-title').forEach(splitSectionWords);

  /* ========================================================================
     3. IntersectionObserver: Reveals & Active Section Tracking
     ======================================================================== */
  const revealTargets = document.querySelectorAll(
    '.section-title, .reveal-fade, .mask-reveal, .seq-num, .workflow-item'
  );

  let revealObserver = null;
  let sectionObserver = null;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    // Active nav highlight
    const trackedSections = document.querySelectorAll('section[id]');
    sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ========================================================================
     4. What I Create: Subtle AI Character Cursor Follow Inside Each Card
     ======================================================================== */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.create-card').forEach((card) => {
      const stage = card.querySelector('.ai-char-stage');
      if (!stage) return;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.transform = `scale(1.06) translate(${(nx * 8).toFixed(1)}px, ${(ny * 8).toFixed(1)}px)`;
      });

      card.addEventListener('mouseleave', () => {
        stage.style.transform = '';
      });
    });
  }

  /* ========================================================================
     5. Smooth Scroll-Driven 300-Frame Background Canvas Animation
     ======================================================================== */
  const FRAME_COUNT = 300;
  const SMOOTHING_SPEED = 12;
  const CONCURRENCY = 8;

  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });

  // Offscreen patch canvas to cleanly remove the bottom-right corner watermark
  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = 88;
  patchCanvas.height = 88;
  const patchCtx = patchCanvas.getContext('2d');

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);

  let width = 0;
  let height = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let lastRenderedFrame = -1;
  let needsRedraw = true;
  let lastTime = performance.now();
  let rafId = 0;

  function frameSrc(index) {
    const num = String(index + 1).padStart(3, '0');
    return `ezgif-frame-${num}.jpg`;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(window.innerWidth * dpr));
    height = Math.max(1, Math.round(window.innerHeight * dpr));
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    needsRedraw = true;
    updateTargetFromScroll();
  }

  function updateTargetFromScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) {
      targetFrame = 0;
      return;
    }
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    targetFrame = progress * (FRAME_COUNT - 1);
  }

  function findNearestLoaded(index) {
    if (loaded[index]) return index;
    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const right = index + offset;
      if (right < FRAME_COUNT && loaded[right]) return right;
      const left = index - offset;
      if (left >= 0 && loaded[left]) return left;
    }
    return -1;
  }

  function drawImageFit(img, alpha) {
    const iw = img.naturalWidth || 1280;
    const ih = img.naturalHeight || 720;
    const scale = Math.min(width / iw, height / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (width - dw) * 0.5;
    const dy = (height - dh) * 0.5;

    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function applyWatermarkPatch(baseImg, ceilImg, frac) {
    const iw = baseImg.naturalWidth || 1280;
    const ih = baseImg.naturalHeight || 720;
    const scale = Math.min(width / iw, height / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (width - dw) * 0.5;
    const dy = (height - dh) * 0.5;

    const wmX = 1116;
    const wmY = 556;
    const wmSize = 88;

    patchCtx.clearRect(0, 0, wmSize, wmSize);
    patchCtx.globalCompositeOperation = 'source-over';
    patchCtx.globalAlpha = 1;
    patchCtx.drawImage(baseImg, wmX, wmY - wmSize, wmSize, wmSize, 0, 0, wmSize, wmSize);
    patchCtx.globalAlpha = 0.5;
    patchCtx.drawImage(baseImg, wmX - wmSize, wmY, wmSize, wmSize, 0, 0, wmSize, wmSize);

    if (ceilImg && frac > 0.005) {
      patchCtx.globalAlpha = frac;
      patchCtx.drawImage(ceilImg, wmX, wmY - wmSize, wmSize, wmSize, 0, 0, wmSize, wmSize);
      patchCtx.globalAlpha = frac * 0.5;
      patchCtx.drawImage(ceilImg, wmX - wmSize, wmY, wmSize, wmSize, 0, 0, wmSize, wmSize);
    }

    patchCtx.globalAlpha = 1;
    patchCtx.globalCompositeOperation = 'destination-in';
    const grad = patchCtx.createRadialGradient(
      wmSize * 0.5, wmSize * 0.5, wmSize * 0.25,
      wmSize * 0.5, wmSize * 0.5, wmSize * 0.5
    );
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.7, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    patchCtx.fillStyle = grad;
    patchCtx.fillRect(0, 0, wmSize, wmSize);
    patchCtx.globalCompositeOperation = 'source-over';

    ctx.globalAlpha = 1;
    ctx.drawImage(
      patchCanvas,
      dx + (wmX / iw) * dw,
      dy + (wmY / ih) * dh,
      (wmSize / iw) * dw,
      (wmSize / ih) * dh
    );
  }

  function render(framePos) {
    const floorIdx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.floor(framePos)));
    const ceilIdx = Math.min(FRAME_COUNT - 1, floorIdx + 1);
    const frac = framePos - floorIdx;

    const baseIdx = findNearestLoaded(floorIdx);
    if (baseIdx === -1) return;

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    drawImageFit(frames[baseIdx], 1);

    const hasCeilBlend = ceilIdx !== floorIdx && frac > 0.005 && loaded[ceilIdx] && loaded[floorIdx];
    if (hasCeilBlend) {
      drawImageFit(frames[ceilIdx], frac);
    }

    applyWatermarkPatch(frames[baseIdx], hasCeilBlend ? frames[ceilIdx] : null, frac);
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (prefersReducedMotion) {
      currentFrame = targetFrame;
    } else {
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) < 0.0005) {
        currentFrame = targetFrame;
      } else {
        const factor = 1 - Math.exp(-SMOOTHING_SPEED * dt);
        currentFrame += diff * factor;
      }
    }

    if (needsRedraw || Math.abs(currentFrame - lastRenderedFrame) > 0.0005) {
      render(currentFrame);
      lastRenderedFrame = currentFrame;
      needsRedraw = false;
    }

    rafId = requestAnimationFrame(tick);
  }

  function buildLoadQueue() {
    const order = [];
    const seen = new Uint8Array(FRAME_COUNT);
    const add = (i) => {
      if (!seen[i]) {
        seen[i] = 1;
        order.push(i);
      }
    };

    add(0);
    for (let step = 15; step >= 1; step = Math.floor(step / 2)) {
      for (let i = 0; i < FRAME_COUNT; i += step) add(i);
    }
    return order;
  }

  function preloadFrames() {
    const queue = buildLoadQueue();
    let cursor = 0;

    function loadOne(index) {
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          const finish = () => {
            frames[index] = img;
            loaded[index] = 1;
            if (Math.abs(index - Math.round(currentFrame)) <= 1 || lastRenderedFrame === -1) {
              needsRedraw = true;
            }
            resolve();
          };
          if (typeof img.decode === 'function') {
            img.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };
        img.onerror = () => resolve();
        img.src = frameSrc(index);
      });
    }

    async function worker() {
      while (cursor < queue.length) {
        const idx = queue[cursor++];
        await loadOne(idx);
      }
    }

    for (let w = 0; w < CONCURRENCY; w++) {
      worker();
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (revealObserver) revealObserver.disconnect();
    if (sectionObserver) sectionObserver.disconnect();
  });

  resize();
  updateTargetFromScroll();
  currentFrame = targetFrame;
  preloadFrames();
  rafId = requestAnimationFrame(tick);
})();
