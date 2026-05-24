/* =========================================================
   SAMRIDDHI — Portfolio · GSAP animations
   Dependencies: GSAP, ScrollTrigger, Lenis (all via CDN)
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;

/* ---------- 1. SMOOTH SCROLL (Lenis) ---------- */
let lenis;
function initSmoothScroll() {
  if (prefersReduced || typeof Lenis === 'undefined') return;
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- 2. CUSTOM CURSOR ---------- */
function initCursor() {
  if (isTouch) return;
  const cursor = document.querySelector('[data-cursor]');
  if (!cursor) return;

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });

  document.querySelectorAll('a, button, [data-magnetic], [data-service], [data-case]').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
  });
}

/* ---------- 3. MAGNETIC BUTTONS ---------- */
function initMagnetic() {
  if (isTouch || prefersReduced) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 0.4;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      gsap.to(el, { x, y, duration: 0.5, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/* ---------- 4. PRELOADER ---------- */
function runPreloader() {
  return new Promise((resolve) => {
    const loader = document.querySelector('[data-loader]');
    const countEl = document.querySelector('[data-loader-count]');
    const barEl = document.querySelector('[data-loader-bar]');

    if (!loader) { resolve(); return; }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(loader, {
          yPercent: -100,
          duration: 1.1,
          ease: 'expo.inOut',
          onComplete: () => {
            loader.style.display = 'none';
            resolve();
          },
        });
      },
    });

    const counter = { v: 0 };
    tl.to(counter, {
      v: 100,
      duration: prefersReduced ? 0.4 : 2.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        countEl.textContent = Math.round(counter.v);
        barEl.style.width = counter.v + '%';
      },
    });
  });
}

/* ---------- 5. HERO ENTRANCE ---------- */
function animateHero() {
  const words = document.querySelectorAll('.hero__title [data-word]');
  const fades = document.querySelectorAll('.hero [data-fade]');
  const meta = document.querySelector('.hero__meta');
  const corners = document.querySelectorAll('.hero__corners .corner');

  gsap.set(words, { yPercent: 110, rotate: 6 });
  gsap.set(fades, { opacity: 0, y: 24 });
  gsap.set(meta, { opacity: 0, y: 14 });
  gsap.set(corners, { opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(meta, { opacity: 1, y: 0, duration: 0.8 }, 0.1)
    .to(words, {
      yPercent: 0,
      rotate: 0,
      duration: 1.4,
      stagger: 0.08,
    }, 0.15)
    .to(fades, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.6)
    .to(corners, { opacity: 1, duration: 0.6, stagger: 0.08 }, 0.8);
}

/* ---------- 6. NAV SCROLL STATE ---------- */
function initNav() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  ScrollTrigger.create({
    start: 'top -40',
    end: 99999,
    onUpdate: (self) => {
      nav.classList.toggle('is-scrolled', self.scroll() > 40);
    },
  });
}

/* ---------- 7. MARQUEE / STRIP ---------- */
function initStrip() {
  const strip = document.querySelector('[data-strip]');
  if (!strip) return;
  const total = strip.scrollWidth / 2;
  gsap.to(strip, {
    x: -total,
    duration: 40,
    ease: 'none',
    repeat: -1,
  });
}

function initBrandsMarquee() {
  document.querySelectorAll('[data-marquee]').forEach((track) => {
    track.innerHTML += track.innerHTML;
    const total = track.scrollWidth / 2;
    const reverse = track.hasAttribute('data-reverse');
    const tween = gsap.fromTo(track,
      { x: reverse ? -total : 0 },
      { x: reverse ? 0 : -total, duration: 60, ease: 'none', repeat: -1 }
    );
    ScrollTrigger.create({
      trigger: track,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = Math.abs(self.getVelocity()) / 1000;
        gsap.to(tween, {
          timeScale: 1 + Math.min(v, 3),
          duration: 0.4,
          overwrite: true,
        });
      },
    });
  });
}

/* ---------- 8. SCROLL REVEALS ---------- */
function initReveals() {
  document.querySelectorAll('[data-fade]').forEach((el) => {
    if (el.closest('.hero')) return; // hero handles its own
    gsap.fromTo(el,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        },
      });
  });
}

/* ---------- WORD-SPLIT HELPER (safe with <em>/<strong> tags) ---------- */
function wrapWords(root, wrapClass = 'word-wrap', innerClass = 'word-inner') {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!node.textContent.trim()) return;
    const parts = node.textContent.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const wrap = document.createElement('span');
        wrap.className = wrapClass;
        wrap.style.display = 'inline-block';
        wrap.style.overflow = 'hidden';
        wrap.style.lineHeight = '1.1';
        wrap.style.paddingBottom = '0.08em';
        const inner = document.createElement('span');
        inner.className = innerClass;
        inner.style.display = 'inline-block';
        inner.textContent = part;
        wrap.appendChild(inner);
        frag.appendChild(wrap);
      }
    });
    node.parentNode.replaceChild(frag, node);
  });
}

/* ---------- 9. ABOUT STATEMENT WORD REVEAL ---------- */
function initAboutReveal() {
  const stmt = document.querySelector('[data-reveal]');
  if (!stmt) return;
  wrapWords(stmt);
  gsap.from(stmt.querySelectorAll('.word-inner'), {
    yPercent: 110,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.018,
    scrollTrigger: {
      trigger: stmt,
      start: 'top 78%',
    },
  });
}

/* ---------- 10. SECTION TITLES WORD REVEAL ---------- */
function initSectionTitles() {
  const titles = document.querySelectorAll('.services__title, .work__title, .brands__title, .process__title');
  titles.forEach((title) => {
    wrapWords(title, 't-wrap', 't-inner');
    gsap.from(title.querySelectorAll('.t-inner'), {
      yPercent: 110,
      rotate: 4,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.06,
      scrollTrigger: {
        trigger: title,
        start: 'top 82%',
      },
    });
  });
}

/* ---------- 11. SERVICE LIST HOVER + REVEAL ---------- */
function initServices() {
  const services = document.querySelectorAll('[data-service]');
  services.forEach((service, i) => {
    gsap.from(service, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'expo.out',
      delay: i * 0.05,
      scrollTrigger: {
        trigger: service,
        start: 'top 88%',
      },
    });
  });
}

/* ---------- 12. CASE STUDIES — PARALLAX + REVEAL ---------- */
function initCases() {
  document.querySelectorAll('[data-case]').forEach((c, i) => {
    const media = c.querySelector('.case__media');
    const body = c.querySelector('.case__body');
    const visual = c.querySelector('.case__visual');

    // Entrance
    gsap.from(c, {
      opacity: 0,
      y: 60,
      duration: 1,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: c,
        start: 'top 80%',
      },
    });

    // Parallax media
    gsap.to(media, {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: c,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Stats counter (parse strong text)
    const stats = c.querySelectorAll('.case__stats strong');
    stats.forEach((s) => {
      const raw = s.textContent.trim();
      const match = raw.match(/^([\d.]+)/);
      if (!match) return;
      const finalNum = parseFloat(match[1]);
      const suffix = raw.slice(match[0].length);
      const prefix = raw.includes('→') ? raw.split('→')[0] + '→ ' : '';
      const obj = { v: 0 };
      // Skip counter on complex strings like "12K → 180K"
      if (raw.includes('→') || raw.includes('$')) return;
      gsap.to(obj, {
        v: finalNum,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: s,
          start: 'top 85%',
        },
        onUpdate: () => {
          const isFloat = finalNum % 1 !== 0;
          s.textContent = (isFloat ? obj.v.toFixed(1) : Math.round(obj.v)) + suffix;
        },
      });
    });

    // 3D tilt on visual (desktop only)
    if (!isTouch && visual) {
      const rect = () => visual.getBoundingClientRect();
      visual.addEventListener('mousemove', (e) => {
        const r = rect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(visual, {
          rotateY: x * 10,
          rotateX: -y * 10,
          duration: 0.6,
          ease: 'power3.out',
        });
      });
      visual.addEventListener('mouseleave', () => {
        gsap.to(visual, {
          rotateX: 0, rotateY: 0,
          duration: 0.8,
          ease: 'elastic.out(1, 0.4)',
        });
      });
    }
  });
}

/* ---------- 13. CONTACT HELLO WORDS ---------- */
function initContact() {
  const words = document.querySelectorAll('.contact__hello [data-word]');
  gsap.set(words, { yPercent: 110, rotate: 5 });
  gsap.to(words, {
    yPercent: 0,
    rotate: 0,
    duration: 1.4,
    ease: 'expo.out',
    stagger: 0.07,
    scrollTrigger: {
      trigger: '.contact__hello',
      start: 'top 80%',
    },
  });
}

/* ---------- 14. BACKGROUND COLOR SHIFT ---------- */
function initBgShift() {
  // Subtle shift when entering the work section (already has its own bg)
  ScrollTrigger.create({
    trigger: '.brands',
    start: 'top center',
    end: 'bottom center',
    onEnter: () => gsap.to('body', { backgroundColor: '#0d0b09', duration: 0.8 }),
    onLeaveBack: () => gsap.to('body', { backgroundColor: '#0a0908', duration: 0.8 }),
    onLeave: () => gsap.to('body', { backgroundColor: '#0a0908', duration: 0.8 }),
  });
}

/* ---------- 14.5 SCROLL PROGRESS BAR ---------- */
function initProgress() {
  const bar = document.querySelector('[data-progress] span');
  if (!bar) return;
  gsap.to(bar, {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      start: 0,
      end: () => document.documentElement.scrollHeight - window.innerHeight,
      scrub: 0.2,
    },
  });
}

/* ---------- 14.6 AVATAR — ring spin, breathing, chips, blink, parallax ---------- */
function initAvatar() {
  const avatar = document.querySelector('[data-avatar]');
  if (!avatar) return;

  const ring = avatar.querySelector('[data-avatar-ring]');
  const frame = avatar.querySelector('[data-avatar-frame]');
  const chips = avatar.querySelectorAll('[data-chip]');
  const eyes  = avatar.querySelectorAll('[data-eyes] .av-eye');

  // Continuous ring rotation
  if (ring) {
    gsap.to(ring, { rotation: 360, duration: 28, ease: 'none', repeat: -1 });
  }

  // Breathing scale on frame
  if (frame && !prefersReduced) {
    gsap.to(frame, {
      scale: 1.025,
      duration: 3.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
  }

  // Entrance: frame mask reveal + chips stagger
  gsap.set(frame, { clipPath: 'circle(0% at 50% 50%)' });
  gsap.set(chips, { opacity: 0, y: 24, scale: 0.85 });

  gsap.timeline({
    scrollTrigger: { trigger: avatar, start: 'top 80%' },
    defaults: { ease: 'expo.out' },
    onComplete: () => {
      // Idle micro-rotation — won't fight y/yPercent used elsewhere
      if (prefersReduced) return;
      chips.forEach((chip, i) => {
        gsap.to(chip, {
          rotation: i % 2 === 0 ? 2.5 : -2.5,
          duration: 2.4 + i * 0.25,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      });
    },
  })
  .to(frame, { clipPath: 'circle(75% at 50% 50%)', duration: 1.4 })
  .to(chips, { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.12 }, '-=0.9');

  // Blink loop
  if (eyes.length && !prefersReduced) {
    const blink = () => {
      gsap.timeline()
        .to(eyes, { scaleY: 0.1, transformOrigin: 'center', duration: 0.08, ease: 'power2.in' })
        .to(eyes, { scaleY: 1, duration: 0.12, ease: 'power2.out' })
        .call(() => gsap.delayedCall(2 + Math.random() * 3, blink));
    };
    gsap.delayedCall(1.5, blink);
  }

  // Avatar parallax on scroll (subtle vertical drift)
  if (!prefersReduced) {
    gsap.to(frame, {
      yPercent: -12,
      ease: 'none',
      scrollTrigger: {
        trigger: avatar,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
    // Chips drift in opposite direction for depth
    chips.forEach((chip, i) => {
      gsap.to(chip, {
        yPercent: i % 2 === 0 ? -20 : 15,
        ease: 'none',
        scrollTrigger: {
          trigger: avatar,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  }

  // Mouse parallax — avatar follows cursor slightly (desktop only)
  if (!isTouch && !prefersReduced) {
    const xTo = gsap.quickTo(frame, 'x', { duration: 0.8, ease: 'power3' });
    const yTo = gsap.quickTo(frame, 'y', { duration: 0.8, ease: 'power3' });
    avatar.addEventListener('mousemove', (e) => {
      const r = avatar.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width * 30;
      const y = (e.clientY - r.top - r.height / 2) / r.height * 30;
      xTo(x); yTo(y);
    });
    avatar.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  }
}

/* ---------- 14.7 ABOUT — hello title + paragraph word reveals ---------- */
function initAboutContent() {
  const hello = document.querySelector('[data-hello]');
  if (hello) {
    wrapWords(hello, 't-wrap', 't-inner');
    gsap.from(hello.querySelectorAll('.t-inner'), {
      yPercent: 110,
      rotate: 4,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.06,
      scrollTrigger: { trigger: hello, start: 'top 82%' },
    });
  }

  document.querySelectorAll('[data-paragraph]').forEach((p) => {
    wrapWords(p, 'p-wrap', 'p-inner');
    gsap.from(p.querySelectorAll('.p-inner'), {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      ease: 'expo.out',
      stagger: 0.012,
      scrollTrigger: {
        trigger: p,
        start: 'top 85%',
        end: 'top 50%',
        scrub: 0.6,
      },
    });
  });
}

/* ---------- 14.8 PROCESS — horizontal pin scroll ---------- */
function initProcess() {
  const track = document.querySelector('[data-process-track]');
  const viewport = document.querySelector('[data-process-viewport]');
  if (!track || !viewport) return;
  if (window.innerWidth < 860) return; // mobile = vertical stack

  const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  const horizontalTween = gsap.to(track, {
    x: () => -getDistance(),
    ease: 'none',
    scrollTrigger: {
      trigger: viewport,
      start: 'top top',
      end: () => '+=' + getDistance(),
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });

  // Step entrance — fade/scale in as each enters viewport during horizontal scroll
  track.querySelectorAll('.step').forEach((step) => {
    gsap.from(step, {
      opacity: 0.3,
      scale: 0.92,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: step,
        containerAnimation: horizontalTween,
        start: 'left 95%',
        end: 'left 55%',
        scrub: true,
      },
    });
  });
}

/* ---------- 14.9 STATS — pinned big-number counters ---------- */
function initStats() {
  const stats = document.querySelector('[data-stats]');
  if (!stats) return;

  // Pin the section briefly so the counters feel anchored
  ScrollTrigger.create({
    trigger: stats,
    start: 'top top',
    end: '+=80%',
    pin: '.stats__inner',
    pinSpacing: true,
    anticipatePin: 1,
  });

  document.querySelectorAll('[data-bignum]').forEach((bn) => {
    const target = parseFloat(bn.dataset.target);
    const suffix = bn.dataset.suffix || '';
    const isFloat = target % 1 !== 0;
    const valueEl = bn.querySelector('.bignum__v');
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: bn,
        start: 'top 85%',
        onEnter: () => bn.classList.add('is-counted'),
      },
      onUpdate: () => {
        valueEl.textContent =
          (isFloat ? obj.v.toFixed(1) : Math.round(obj.v)) + suffix;
      },
    });
  });
}

/* ---------- 15. ANCHOR LINKS — Lenis ---------- */
function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -40, duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ---------- BOOT ---------- */
window.addEventListener('load', async () => {
  initSmoothScroll();
  initCursor();
  initMagnetic();
  initNav();

  await runPreloader();
  document.body.classList.add('is-ready');

  animateHero();
  initProgress();
  initStrip();
  initBrandsMarquee();
  initAvatar();
  initAboutContent();
  initSectionTitles();
  initServices();
  initProcess();
  initStats();
  initCases();
  initContact();
  initReveals();
  initBgShift();
  initAnchors();

  ScrollTrigger.refresh();
});
