(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PRODUCTS = [
    { name: 'Atlas Lounge', tag: 'bestseller', mat: 'Atlas cedar, hand-woven doum palm, thuya inlay', copy: 'Low lounge armchair with flat wide arms and a curved cedar back', price: 690, rate: '4.9', tags: ['lounge', 'handwoven'], img: 'p-atlas.jpg' },
    { name: 'Tizi Chair', tag: 'popular', mat: 'Atlas cedar, hand-woven doum palm, oil finish', copy: 'Ladder-back dining chair with three cedar slats and a woven seat', price: 320, rate: '4.8', tags: ['dining', 'cedar'], img: 'p-tizi.jpg' },
    { name: 'Ourika Low', tag: 'new', mat: 'Atlas cedar, doum palm, cognac leather cushion', copy: 'Wide armless lounge chair with a thuya-burl back and leather cushion', price: 560, rate: '5.0', tags: ['lounge', 'leather'], img: 'p-ourika.jpg' },
    { name: 'Souk Stool', tag: 'counter', mat: 'Atlas cedar, round doum palm seat, footrest rail', copy: 'Counter-height stool with a woven round seat and a square footrest', price: 240, rate: '4.7', tags: ['kitchen', 'bar'], img: 'p-souk.jpg' },
    { name: 'Medina Bench', tag: 'premium', mat: 'Atlas cedar, doum palm, thuya-burl backrest', copy: 'Two-seat bench with low arms for an entry, a terrace or a table', price: 880, rate: '4.9', tags: ['bench', 'two-seat'], img: 'p-medina.jpg' },
    { name: 'Agafay Rocker', tag: 'signature', mat: 'Atlas cedar rockers, woven doum palm seat and back', copy: 'Rocking lounge chair with a reclined woven back and long cedar rockers', price: 740, rate: '4.8', tags: ['rocker', 'lounge'], img: 'p-agafay.jpg' },
  ];
  const EXTRA = {
    'Atlas Lounge':  { cat: 'lounge', dims: 'W 74 x D 78 x H 76 cm, seat height 38 cm', weight: '11 kg', lead: '4 to 5 weeks' },
    'Tizi Chair':    { cat: 'dining', dims: 'W 46 x D 50 x H 84 cm, seat height 46 cm', weight: '5 kg', lead: '3 to 4 weeks' },
    'Ourika Low':    { cat: 'lounge', dims: 'W 70 x D 74 x H 70 cm, seat height 36 cm', weight: '10 kg', lead: '4 to 5 weeks' },
    'Souk Stool':    { cat: 'stools', dims: 'W 40 x D 40 x H 66 cm, seat height 66 cm', weight: '4 kg', lead: '3 to 4 weeks' },
    'Medina Bench':  { cat: 'benches', dims: 'W 128 x D 52 x H 78 cm, seat height 44 cm', weight: '16 kg', lead: '5 to 6 weeks' },
    'Agafay Rocker': { cat: 'lounge', dims: 'W 66 x D 96 x H 84 cm, seat height 38 cm', weight: '13 kg', lead: '5 to 6 weeks' },
  };
  PRODUCTS.forEach((p) => Object.assign(p, EXTRA[p.name], { slug: p.name.toLowerCase().split(' ')[0] }));
  const FINISHES = [['Natural cedar', '#B07A4E'], ['Smoked cedar', '#6E4426'], ['Black oil', '#2A2622']];

  // cart: kept in localStorage so every page shares it
  const CART_KEY = 'dooum-cart';
  const cart = {
    get: () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } },
    set: (items) => { localStorage.setItem(CART_KEY, JSON.stringify(items)); cart.sync(); },
    count: () => cart.get().reduce((n, x) => n + x.qty, 0),
    add: (slug, finish = FINISHES[0][0], qty = 1) => {
      const items = cart.get(); const hit = items.find((x) => x.slug === slug && x.finish === finish);
      if (hit) hit.qty += qty; else items.push({ slug, finish, qty }); cart.set(items);
    },
    sync: () => document.querySelectorAll('.nav-bag').forEach((b) => {
      const n = cart.count(), badge = b.querySelector('.nav-badge');
      badge.textContent = n; badge.hidden = n === 0;
      b.setAttribute('aria-label', n ? `Cart, ${n} item${n === 1 ? '' : 's'}` : 'Cart, empty');
    }),
  };

  // nav: a full-width line. Logo, a hairline across, cart and menu. Light over the hero, ink on paper after it.
  const LINKS = [['catalog.html', 'Catalog'], ['custom.html', 'Individual order'], ['portfolio.html', 'Portfolio'], ['delivery.html', 'Payment &amp; Delivery']];
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const cur = (h) => (h === here || (here === 'product.html' && h === 'catalog.html') ? ' aria-current="page"' : '');
  const logo = '<a href="index.html" class="nav-logo text-[30px] font-light leading-none tracking-[-0.06em]" aria-label="dooum home">dooum</a>';
  const bag = `<a href="cart.html" class="nav-bag inline-flex items-center gap-2 text-[15px]" aria-label="Cart"><span class="ulink">Cart</span><span class="nav-badge tabular-nums" hidden>0</span></a>`;
  const menuBtn = `<button type="button" data-menu-btn class="nav-menu inline-flex items-center gap-2.5 text-[15px]" aria-expanded="false" aria-controls="mnav"><span data-menu-label>Menu</span><span class="nav-dot" aria-hidden="true"></span></button>`;
  const panel = `<div id="mnav" hidden class="nav-panel">
      <div class="mx-auto grid max-w-[1440px] gap-12 px-5 pb-12 pt-28 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-12 lg:pb-16">
        <ul>${LINKS.map(([h, l], i) => `<li style="--i:${i}"><a class="nav-big" href="${h}"${cur(h)}>${l}</a></li>`).join('')}</ul>
        <div class="space-y-2 text-[14.5px] text-paper/60"><p><a class="ulink" href="cart.html">Your cart</a></p><p><a class="ulink" href="delivery.html#contact">Write to us</a></p><p>Workshop in Marrakech</p></div>
      </div>
    </div>`;

  const nav = () => `
  <div class="site-nav fixed inset-x-0 top-0 z-40" data-site-nav>
    ${panel}
    <nav class="nav-bar relative z-[1] mx-auto flex h-[76px] max-w-[1440px] items-center gap-5 px-5 sm:gap-8 sm:px-8 lg:px-12" aria-label="Main">
      ${logo}
      <span class="nav-rule h-px flex-1" aria-hidden="true"></span>
      ${bag}
      ${menuBtn}
    </nav>
  </div>`;

  const card = (p, i, grid) => `
  <article data-product="${p.name}" class="pcard flex flex-col rounded-[26px] p-2 text-ink ${grid ? 'bg-paper2' : 'w-[82vw] max-w-[390px] shrink-0 bg-paper sm:w-[360px] lg:w-auto lg:max-w-none'}" data-reveal style="--t:${(i % 3) * 0.08}s">
    <div class="px-4 pb-4 pt-4">
      <div class="flex items-center justify-between gap-3">
        <h3 class="text-[22px] font-medium tracking-[-0.02em]"><a class="ulink" href="product.html?p=${p.slug}">${p.name}</a></h3>
        <span class="rounded-full border border-ink/15 px-2.5 py-0.5 text-[12px] text-mute">${p.tag}</span>
      </div>
      <p class="mt-1.5 text-[12.5px] text-mute">${p.mat}</p>
      <p class="mt-3 text-[14px] leading-snug text-ink/80">${p.copy}</p>
      <div class="mt-4 flex items-center justify-between">
        <p class="text-[24px] font-semibold tabular-nums tracking-[-0.02em]">$${p.price}</p>
        <button type="button" data-add class="btn btn-ink !h-9 !px-5 !text-[13px]">Buy now</button>
      </div>
    </div>
    <div class="pimg relative aspect-[1/0.92] overflow-hidden rounded-[20px] bg-paper2">
      <img src="assets/img/${p.img}" alt="${p.name}, ${p.copy.toLowerCase()}" loading="lazy" class="h-full w-full object-cover" />
      <button type="button" data-quick class="absolute inset-0 z-[1] cursor-zoom-in rounded-[20px]" aria-label="Quick view: ${p.name}" aria-haspopup="dialog"></button>
      <div class="pointer-events-none absolute inset-x-3 bottom-3 z-[2] flex items-center justify-between text-[12px]">
        <span class="inline-flex items-center gap-1 rounded-full bg-paper/85 px-2.5 py-1 backdrop-blur"><i class="ph-fill ph-star text-[11px]" aria-hidden="true"></i>${p.rate}<span class="sr-only"> out of 5</span></span>
        <span class="flex gap-1.5">${p.tags.map((t) => `<span class="rounded-full bg-paper/85 px-2.5 py-1 backdrop-blur">${t}</span>`).join('')}</span>
      </div>
    </div>
  </article>`;

  const home = () => `
  <main>
  <section id="about" class="mx-auto max-w-[1440px] px-5 pb-28 pt-24 sm:px-8 lg:px-12 lg:pt-32">
    <div class="flex flex-wrap items-end justify-between gap-6" data-reveal>
      <h2 data-split class="text-[34px] font-normal leading-[1.08] tracking-[-0.03em] sm:text-[46px]"><span class="text-sage">Elegant furniture</span><br />for sophisticated interiors</h2>
      <p class="text-[22px] text-sage sm:text-[26px]">About us</p>
    </div>
    <div class="mt-12 grid gap-5 md:grid-cols-[1fr_1.05fr] lg:gap-6">
      <div data-clip data-plx="34" class="overflow-hidden rounded-[22px] md:row-span-2">
        <img src="assets/img/about-room.jpg" alt="Bedroom with sage tadelakt walls, a low cedar bed in white linen and a woven cedar armchair by the window" loading="lazy" class="aspect-[4/3.4] h-full w-full object-cover" />
      </div>
      <div data-clip data-plx="-20" style="--t:.12s" class="overflow-hidden rounded-[22px]">
        <img src="assets/img/about-detail.jpg" alt="Close-up of hand-woven doum palm wrapped around a cedar seat rail" loading="lazy" class="aspect-[16/9.5] w-full object-cover" />
      </div>
      <div class="flex flex-col justify-between gap-8 py-2 md:pl-2" data-reveal style="--t:.2s">
        <div class="max-w-[540px] space-y-4 text-[15.5px] leading-relaxed text-ink/80">
          <p>We build furniture with clear architecture, clean lines and close attention to detail, for people who want more than an object in a room.</p>
          <p>Every piece should feel good, stay strong and outlast the trend it was bought in.</p>
        </div>
        <a href="portfolio.html" class="group inline-flex items-center gap-2 text-[15px] font-medium text-sagedeep"><span class="ulink">See our interiors</span><i class="ph ph-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true"></i></a>
      </div>
    </div>
  </section>

  <section id="collection" class="bg-night py-24 text-paper lg:py-32">
    <div class="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <div class="flex flex-wrap items-center justify-between gap-6" data-reveal>
        <h2 data-split class="text-[34px] font-normal tracking-[-0.03em] sm:text-[44px]"><span class="text-sage">Fresh</span> collection</h2>
        <a href="catalog.html" class="btn btn-paper !h-11 !px-10">Go to full catalog</a>
      </div>
    </div>
    <div data-rail class="rail no-scrollbar mt-12 flex gap-4 overflow-x-auto px-5 pb-2 sm:px-8 lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-12">
      ${PRODUCTS.slice(0, 3).map(card).join('')}
    </div>
    <div data-rail2 class="rail no-scrollbar mt-5 hidden gap-5 lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-3 lg:px-12">
      ${PRODUCTS.slice(3).map(card).join('')}
    </div>
    <div class="mt-8 flex justify-center gap-1.5 text-paper lg:hidden" data-dots aria-hidden="true"></div>
  </section>
  </main>`;

  const footer = () => `
  <footer id="footer" class="mx-auto max-w-[1440px] px-5 pb-10 pt-20 sm:px-8 lg:px-12">
    <div class="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div>
        <p class="text-[44px] font-medium leading-none tracking-[-0.06em]">dooum</p>
        <p class="mt-4 max-w-[300px] text-[14.5px] leading-relaxed text-mute">Furniture workshop in Marrakech. Cedar, walnut and thuya, made to order and delivered by the people who built it.</p>
      </div>
      <div class="text-[14.5px]"><p class="font-medium">Shop</p><ul class="mt-4 space-y-2.5 text-mute"><li><a class="ulink" href="catalog.html">Catalog</a></li><li><a class="ulink" href="cart.html">Your cart</a></li><li><a class="ulink" href="custom.html">Individual order</a></li><li><a class="ulink" href="portfolio.html">Portfolio</a></li></ul></div>
      <div class="text-[14.5px]"><p class="font-medium">Service</p><ul class="mt-4 space-y-2.5 text-mute"><li><a class="ulink" href="delivery.html">Payment &amp; Delivery</a></li><li><a class="ulink" href="delivery.html#returns">Returns</a></li><li><a class="ulink" href="delivery.html#faq">Questions</a></li></ul></div>
      <form class="text-[14.5px]" data-news novalidate>
        <label for="nl" class="font-medium">New pieces, once a month</label>
        <div class="mt-4 flex h-12 items-center rounded-full bg-paper2 pl-5 pr-1.5 focus-within:ring-2 focus-within:ring-ink/40">
          <input id="nl" type="email" required autocomplete="email" placeholder="you@email.com" class="min-w-0 flex-1 bg-transparent text-[14.5px] text-ink placeholder:text-mute focus:outline-none" />
          <button class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-paper" aria-label="Subscribe"><i class="ph ph-arrow-right" aria-hidden="true"></i></button>
        </div>
        <p data-news-msg class="mt-2 min-h-5 text-[13px] text-mute" aria-live="polite"></p>
      </form>
    </div>
    <div class="mt-20 overflow-hidden pb-[1.2vw]" aria-hidden="true"><div><p data-fit data-footword class="wordmark text-ink">dooum</p></div></div>
    <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6 text-[12.5px] text-mute">
      <p>&copy; 2026 dooum workshop</p>
      <p>Handmade in Marrakech.</p>
    </div>
  </footer>

  <dialog data-qv class="qv" aria-labelledby="qv-name" data-lenis-prevent>
    <div data-product class="grid gap-2 p-2 md:grid-cols-[1.1fr_1fr]">
      <div class="overflow-hidden rounded-[22px] bg-paper2"><img data-qv-img src="" alt="" class="aspect-[1/0.92] h-full w-full object-cover" /></div>
      <div class="flex flex-col px-4 pb-4 pt-5 md:px-6 md:py-6">
        <div class="flex items-start justify-between gap-4">
          <h3 id="qv-name" data-qv-name class="text-[30px] font-medium leading-tight tracking-[-0.03em]"></h3>
          <button type="button" data-qv-close class="-mr-2 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-ink/5" aria-label="Close"><i class="ph ph-x text-[20px]" aria-hidden="true"></i></button>
        </div>
        <p data-qv-mat class="mt-2 text-[13.5px] text-mute"></p>
        <p data-qv-copy class="mt-5 text-[16px] leading-relaxed text-ink/80"></p>
        <a data-qv-link href="catalog.html" class="group mt-4 inline-flex items-center gap-2 text-[14.5px] font-medium text-sagedeep"><span class="ulink">Sizes, finishes and delivery</span><i class="ph ph-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true"></i></a>
        <div class="mt-auto flex items-center justify-between gap-4 pt-8">
          <p data-qv-price class="text-[30px] font-semibold tabular-nums tracking-[-0.02em]"></p>
          <button type="button" data-add class="btn btn-ink !px-8">Buy now</button>
        </div>
      </div>
    </div>
  </dialog>`;



  document.querySelectorAll('[data-nav]').forEach((el) => (el.outerHTML = nav()));
  document.querySelectorAll('[data-rest]').forEach((el) => (el.outerHTML = home() + footer()));
  document.querySelectorAll('[data-footer]').forEach((el) => (el.outerHTML = footer()));
  cart.sync();
  window.ARZ = { PRODUCTS, FINISHES, card, cart, reduce };
  document.dispatchEvent(new Event('arz:ready'));

  // nav state: solid once the hero has passed under it (IntersectionObserver, no scroll listener)
  const sn = document.querySelector('[data-site-nav]');
  const hero = document.querySelector('[data-hero]');
  if (sn && !hero) sn.classList.add('is-solid');
  if (sn && hero) new IntersectionObserver(([e]) => sn.classList.toggle('is-solid', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  else sn?.classList.add('is-solid');

  // menu: full-width panel drops from the top; the button reads Close while it is open
  const mb = document.querySelector('[data-menu-btn]');
  const mn = document.getElementById('mnav');
  const setMenu = (open) => {
    mb.setAttribute('aria-expanded', String(open));
    mb.querySelector('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
    mn.hidden = !open;
    sn.classList.toggle('is-open', open);
    open ? window.arzLenis?.stop() : window.arzLenis?.start();
  };
  mb?.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true'));
  const closeMenu = () => { if (mn && !mn.hidden) setMenu(false); };
  mn?.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn && !mn.hidden) { closeMenu(); mb.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-site-nav]')) closeMenu(); });

  // split [data-letters] into masked letters for the load-in rise
  document.querySelectorAll('[data-letters]').forEach((el) => {
    const base = +(el.dataset.letters || 0);
    el.innerHTML = [...el.textContent].map((ch, i) => `<span class="rise${ch === '&' ? ' amp' : ''}" style="--i:${base + i}"><span>${ch === '&' ? '&amp;' : ch}</span></span>`).join('');
  });

  // fit wordmarks to their box width
  const fits = [...document.querySelectorAll('[data-fit]')];
  const fit = () => fits.forEach((el) => {
    const target = el.parentElement.clientWidth * (+el.dataset.fit || 1);
    el.style.width = 'max-content'; el.style.fontSize = '100px';
    const w = el.scrollWidth;
    el.style.fontSize = `${Math.min(100 * (target / w), +el.dataset.fitMax || 9999)}px`;
  });
  fit();
  document.fonts?.ready.then(fit);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 80); });

  // load-in
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded')));

  // scroll reveals
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal],[data-clip]').forEach((el) => io.observe(el));
  window.ARZ.observe = (root) => root.querySelectorAll('[data-reveal],[data-clip]').forEach((el) => io.observe(el));

  // pointer depth: sets --px/--py (-1..1) on [data-depth-root]
  const root = document.querySelector('[data-depth-root]');
  if (root && !reduce && matchMedia('(pointer: fine)').matches) {
    let raf = 0, nx = 0, ny = 0;
    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(() => { root.style.setProperty('--px', nx.toFixed(3)); root.style.setProperty('--py', ny.toFixed(3)); raf = 0; });
    });
    root.addEventListener('pointerleave', () => { root.style.setProperty('--px', 0); root.style.setProperty('--py', 0); });
  }

  // carousel dots (mobile rail)
  const rail = document.querySelector('[data-rail]');
  const dots = document.querySelector('[data-dots]');
  if (rail && dots) {
    // on small screens the rail shows all six cards
    const extra = document.querySelector('[data-rail2]');
    const mq = matchMedia('(min-width: 1024px)');
    const sync = () => {
      if (!mq.matches && extra && extra.children.length) { while (extra.firstElementChild) rail.appendChild(extra.firstElementChild); }
      else if (mq.matches && rail.children.length > 3 && extra) { while (rail.children.length > 3) extra.appendChild(rail.children[3]); }
      dots.innerHTML = [...rail.children].map((_, i) => `<span class="dot" ${i === 0 ? 'aria-current="true"' : ''}></span>`).join('');
      rail.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      extra?.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    };
    sync(); mq.addEventListener('change', sync);
    rail.addEventListener('scroll', () => {
      const w = rail.firstElementChild?.getBoundingClientRect().width || 1;
      const i = Math.round(rail.scrollLeft / (w + 16));
      dots.querySelectorAll('.dot').forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
    }, { passive: true });
  }

  // buy now feedback + cart count
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b || b.dataset.done) return;
    const box = b.closest('[data-product]');
    const p = PRODUCTS.find((x) => x.name === box?.dataset.product);
    if (!p) return;
    b.dataset.done = '1';
    const finish = box.querySelector('[name="finish"]:checked')?.value;
    const qty = +(box.querySelector('[data-qty]')?.value || 1);
    const t = b.textContent; b.textContent = 'Added';
    Promise.resolve(window.arzFly ? window.arzFly(b) : null).then(() => { cart.add(p.slug, finish, qty); window.arzBump?.(); });
    setTimeout(() => { b.textContent = t; delete b.dataset.done; }, 1600);
  });

  // quick view: the card photo grows into the dialog (View Transitions where supported)
  const qv = document.querySelector('[data-qv]');
  if (qv) {
    const qImg = qv.querySelector('[data-qv-img]');
    let srcImg = null, opener = null;
    const vt = (fn) => (document.startViewTransition && !reduce ? document.startViewTransition(fn).finished : Promise.resolve(fn()));
    const open = (btn) => {
      const card = btn.closest('[data-product]');
      const p = PRODUCTS.find((x) => x.name === card.dataset.product);
      opener = btn; srcImg = card.querySelector('.pimg img');
      srcImg.style.viewTransitionName = 'qv-img';
      vt(() => {
        srcImg.style.viewTransitionName = '';
        qv.querySelector('[data-product]').dataset.product = p.name;
        qImg.src = srcImg.currentSrc || srcImg.src; qImg.alt = srcImg.alt;
        qv.querySelector('[data-qv-name]').textContent = p.name;
        qv.querySelector('[data-qv-mat]').textContent = p.mat;
        qv.querySelector('[data-qv-copy]').textContent = p.copy + '.';
        qv.querySelector('[data-qv-price]').textContent = '$' + p.price;
        qv.querySelector('[data-qv-link]').href = 'product.html?p=' + p.slug;
        qImg.style.viewTransitionName = 'qv-img';
        qv.showModal();
        window.arzLenis?.stop();
      }).then(() => { qImg.style.viewTransitionName = ''; });
    };
    const close = () => {
      if (!qv.open) return;
      qImg.style.viewTransitionName = 'qv-img';
      vt(() => {
        qImg.style.viewTransitionName = '';
        qv.close();
        if (srcImg) srcImg.style.viewTransitionName = 'qv-img';
        window.arzLenis?.start();
      }).then(() => { if (srcImg) srcImg.style.viewTransitionName = ''; opener?.focus({ preventScroll: true }); });
    };
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-quick]'); if (b) open(b); });
    qv.querySelector('[data-qv-close]').addEventListener('click', close);
    qv.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    qv.addEventListener('click', (e) => { if (e.target === qv) close(); });
  }

  // newsletter validation
  const f = document.querySelector('[data-news]');
  f?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = f.querySelector('input'), msg = f.querySelector('[data-news-msg]');
    if (!inp.checkValidity()) { msg.textContent = 'Enter an email like name@domain.com'; msg.className = 'mt-2 min-h-5 text-[13px] text-[#9A3B2E]'; inp.focus(); return; }
    msg.textContent = 'Subscribed. First letter arrives next month.'; msg.className = 'mt-2 min-h-5 text-[13px] text-sagedeep'; inp.value = '';
  });

})();
