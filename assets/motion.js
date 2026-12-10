// arz&dar motion layer. Loaded after site.js. Needs gsap, ScrollTrigger, SplitText, Lenis (CDN).
// Every effect here has a reason: hero exit = depth story, headings = reading order,
// image parallax = depth, footer word = closing signature, fly-to-cart = feedback.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add('has-motion');

  // smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync
  if (Lenis) {
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -88 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.arzLenis = lenis;
  }

  // 1. hero exit: letters drift up at their own speeds and fade, chair outruns the room, room dims
  const hero = document.querySelector('[data-depth-root]');
  if (hero) {
    const speeds = [150, 95, 175, 70, 130, 205, 110, 160];
    hero.querySelectorAll('.wordmark .rise').forEach((el, i) => el.style.setProperty('--k', speeds[i % speeds.length]));
    ScrollTrigger.create({
      trigger: hero, start: 'top top', end: 'bottom top',
      onUpdate: (s) => hero.style.setProperty('--sy', s.progress.toFixed(4)),
    });
  }

  // 2. headings: words rise from behind a mask; the sage words fill to the text colour as you read
  document.querySelectorAll('[data-split]').forEach((h) => {
    const box = h.closest('[data-reveal]');
    if (box) { box.removeAttribute('data-reveal'); box.style.opacity = 1; }
    const others = box ? [...box.children].filter((c) => c !== h) : [];
    const split = SplitText.create(h, { type: 'words', mask: 'words' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    tl.from(split.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06 });
    if (others.length) tl.from(others, { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.25);
    const fill = h.closest('#collection') ? '#EEF0EA' : '#1B1C19';
    if (!h.matches('h1')) h.querySelectorAll('.text-sage').forEach((s) => gsap.to(s, {
      color: fill, ease: 'none',
      scrollTrigger: { trigger: h, start: 'top 70%', end: 'top 30%', scrub: true },
    }));
  });

  // 3. about images: the photo moves inside its frame; the two photos move in opposite directions
  document.querySelectorAll('[data-plx]').forEach((frame) => {
    const r = +frame.dataset.plx;
    frame.classList.add('plx');
    ScrollTrigger.create({
      trigger: frame, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => frame.style.setProperty('--pl', ((s.progress - 0.5) * 2 * r).toFixed(2) + 'px'),
    });
  });

  // 6. footer: the name rises letter by letter as the page ends
  const fw = document.querySelector('[data-footword]');
  if (fw) {
    const chars = SplitText.create(fw, { type: 'chars' }).chars;
    gsap.from(chars, {
      yPercent: 105, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: fw.parentElement.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    });
  }

  // buy now: a copy of the photo flies into the nav cart, then the count pops
  const bag = () => document.querySelector('.nav-bag');
  window.arzFly = (btn) => {
    const src = btn.closest('[data-product]')?.querySelector('img');
    const to = bag();
    if (!src || !to) return null;
    const a = src.getBoundingClientRect(), b = to.getBoundingClientRect();
    const size = Math.min(a.width, a.height, 220);
    const ghost = Object.assign(document.createElement('img'), { src: src.currentSrc || src.src, alt: '' });
    ghost.className = 'fly-ghost';
    Object.assign(ghost.style, { left: a.left + (a.width - size) / 2 + 'px', top: a.top + (a.height - size) / 2 + 'px', width: size + 'px', height: size + 'px' });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    return new Promise((done) => {
      gsap.timeline({ onComplete: () => { ghost.remove(); done(); } })
        .to(ghost, { scale: 0.92, duration: 0.18, ease: 'power2.out' })
        .to(ghost, { x: dx, duration: 0.75, ease: 'power2.inOut' })
        .to(ghost, { y: dy, duration: 0.75, ease: 'back.in(1.4)' }, '<')
        .to(ghost, { scale: 40 / size, borderRadius: '50%', duration: 0.75, ease: 'power2.in' }, '<')
        .to(ghost, { opacity: 0, duration: 0.15 }, '-=0.12');
    });
  };
  window.arzBump = () => {
    const b = bag(); if (!b) return;
    gsap.fromTo(b.querySelector('.nav-badge'), { scale: 1.7 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    gsap.fromTo(b.querySelector('i'), { rotate: -14 }, { rotate: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)' });
  };

  // images and fonts change heights after load: re-measure once
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
