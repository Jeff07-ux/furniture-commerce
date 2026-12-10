// arz&dar inner pages: catalog filters, product detail, cart, order and contact forms.
// Runs after site.js, which renders the nav, footer and quick view and exposes window.ARZ.
(() => {
  const { PRODUCTS, FINISHES, card, cart, observe } = window.ARZ;
  const page = document.body.dataset.page;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => '$' + n.toLocaleString('en-US');
  const bySlug = (s) => PRODUCTS.find((p) => p.slug === s);

  // ---------- catalog: category chips + sort, the grid re-renders and re-reveals ----------
  if (page === 'catalog') {
    const grid = $('[data-grid]'), count = $('[data-count]');
    const state = { cat: new URLSearchParams(location.search).get('c') || 'all', sort: 'featured' };
    const render = () => {
      let list = PRODUCTS.filter((p) => state.cat === 'all' || p.cat === state.cat);
      if (state.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
      if (state.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
      grid.innerHTML = list.length
        ? list.map((p, i) => card(p, i, true)).join('')
        : `<div class="col-span-full rounded-[26px] bg-paper2 px-8 py-16 text-center"><p class="text-[22px] tracking-[-0.02em]">Nothing in this category yet.</p><p class="mt-2 text-mute">We can make it for you.</p><a href="custom.html" class="btn btn-ink mt-6 !h-11 !px-8">Start an individual order</a></div>`;
      count.textContent = `${list.length} piece${list.length === 1 ? '' : 's'}`;
      $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
      observe(grid);
    };
    $$('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      state.cat = b.dataset.cat;
      history.replaceState(null, '', state.cat === 'all' ? 'catalog.html' : `catalog.html?c=${state.cat}`);
      render();
    }));
    $('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
    render();
  }

  // ---------- product: one template, filled from ?p= ----------
  if (page === 'product') {
    const p = bySlug(new URLSearchParams(location.search).get('p')) || PRODUCTS[0];
    document.title = `${p.name} | arz&dar`;
    const root = $('[data-pdp]');
    root.dataset.product = p.name;
    $('[data-p-name]').textContent = p.name;
    $('[data-p-crumb]').textContent = p.name;
    $('[data-p-tag]').textContent = p.tag;
    $('[data-p-mat]').textContent = p.mat;
    $('[data-p-copy]').textContent = p.copy + '.';
    $('[data-p-rate]').textContent = p.rate;
    $('[data-p-dims]').textContent = p.dims;
    $('[data-p-weight]').textContent = p.weight;
    $('[data-p-lead]').textContent = p.lead;
    const main = $('[data-p-img]');
    main.src = `assets/img/${p.img}`;
    main.alt = `${p.name}, ${p.copy.toLowerCase()}`;
    // gallery thumbs swap the main photo
    const shots = [[`assets/img/${p.img}`, main.alt], ['assets/img/about-detail.jpg', 'Hand-woven doum palm wrapped around a cedar rail'], ['assets/img/living.jpg', 'Cedar pieces together in a sage plaster living room']];
    $('[data-thumbs]').innerHTML = shots.map(([src, alt], i) => `<button type="button" data-thumb="${i}" aria-label="Show photo ${i + 1}: ${alt}" aria-pressed="${i === 0}" class="thumb overflow-hidden rounded-[16px] bg-paper2"><img src="${src}" alt="" class="aspect-square w-full object-cover" /></button>`).join('');
    $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
      const [src, alt] = shots[+b.dataset.thumb];
      $$('[data-thumb]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      main.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
      main.src = src; main.alt = alt;
    }));
    // finish + quantity drive the price line
    $('[data-finishes]').innerHTML = FINISHES.map(([n, c], i) => `<label class="finish"><input type="radio" name="finish" value="${n}" ${i ? '' : 'checked'} class="sr-only" /><span class="swatch" style="--c:${c}"></span><span>${n}</span></label>`).join('');
    const qty = $('[data-qty]');
    const price = () => { $('[data-p-price]').textContent = money(p.price * +qty.value); };
    $$('[data-step]').forEach((b) => b.addEventListener('click', () => { qty.value = Math.min(12, Math.max(1, +qty.value + +b.dataset.step)); price(); }));
    price();
    const others = PRODUCTS.filter((x) => x !== p && x.cat === p.cat).concat(PRODUCTS.filter((x) => x !== p && x.cat !== p.cat)).slice(0, 3);
    $('[data-related]').innerHTML = others.map((x, i) => card(x, i, true)).join('');
    observe(document);
  }

  // ---------- cart: reads the shared store, every change re-renders ----------
  if (page === 'cart') {
    const list = $('[data-lines]'), sum = $('[data-summary]');
    const SHIP_FREE = 1500;
    const render = () => {
      const items = cart.get().filter((x) => bySlug(x.slug));
      if (!items.length) {
        list.innerHTML = `<div class="rounded-[26px] bg-paper2 px-8 py-16 text-center"><i class="ph ph-armchair text-[40px] text-sagedeep" aria-hidden="true"></i><p class="mt-4 text-[24px] tracking-[-0.02em]">Your cart is empty.</p><p class="mt-2 text-mute">Every piece is made in our Marrakech workshop.</p><a href="catalog.html" class="btn btn-ink mt-7 !h-11 !px-8">Browse the catalog</a></div>`;
        sum.hidden = true;
        return;
      }
      sum.hidden = false;
      list.innerHTML = items.map((x, i) => {
        const p = bySlug(x.slug);
        return `<article class="grid grid-cols-[96px_1fr] gap-5 rounded-[26px] bg-paper2 p-3 sm:grid-cols-[140px_1fr]" data-line="${i}">
          <a href="product.html?p=${p.slug}" class="overflow-hidden rounded-[18px]"><img src="assets/img/${p.img}" alt="${p.name}" class="aspect-square h-full w-full object-cover" /></a>
          <div class="flex min-w-0 flex-col justify-between gap-3 py-1 pr-2">
            <div class="flex items-start justify-between gap-3">
              <div><h2 class="text-[20px] font-medium tracking-[-0.02em]"><a class="ulink" href="product.html?p=${p.slug}">${p.name}</a></h2><p class="mt-1 text-[13px] text-mute">${x.finish}</p></div>
              <p class="text-[20px] font-semibold tabular-nums tracking-[-0.02em]">${money(p.price * x.qty)}</p>
            </div>
            <div class="flex items-center justify-between gap-3">
              <div class="stepper" role="group" aria-label="Quantity of ${p.name}">
                <button type="button" data-dec="${i}" aria-label="One less"><i class="ph ph-minus" aria-hidden="true"></i></button>
                <span class="tabular-nums" aria-live="polite">${x.qty}</span>
                <button type="button" data-inc="${i}" aria-label="One more"><i class="ph ph-plus" aria-hidden="true"></i></button>
              </div>
              <button type="button" data-del="${i}" class="text-[13.5px] text-mute hover:text-ink"><span class="ulink">Remove</span></button>
            </div>
          </div>
        </article>`;
      }).join('');
      const sub = items.reduce((n, x) => n + bySlug(x.slug).price * x.qty, 0);
      const ship = sub >= SHIP_FREE ? 0 : 90;
      $('[data-sub]').textContent = money(sub);
      $('[data-ship]').textContent = ship ? money(ship) : 'Free';
      $('[data-total]').textContent = money(sub + ship);
      $('[data-ship-note]').textContent = ship ? `Add ${money(SHIP_FREE - sub)} more for free white-glove delivery.` : 'White-glove delivery is included.';
      const lead = Math.max(...items.map((x) => +bySlug(x.slug).lead.match(/to (\d+)/)[1]));
      $('[data-lead]').textContent = `Ready to ship in about ${lead} weeks: each piece is made for you.`;
    };
    list.addEventListener('click', (e) => {
      const items = cart.get();
      const b = e.target.closest('[data-inc],[data-dec],[data-del]');
      if (!b) return;
      const i = +(b.dataset.inc ?? b.dataset.dec ?? b.dataset.del);
      if (b.dataset.inc !== undefined) items[i].qty = Math.min(12, items[i].qty + 1);
      if (b.dataset.dec !== undefined) items[i].qty -= 1;
      if (b.dataset.del !== undefined || items[i].qty < 1) items.splice(i, 1);
      cart.set(items); render();
    });
    $('[data-checkout]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target, msg = $('[data-checkout-msg]');
      const bad = $$('input[required]', f).filter((x) => !x.checkValidity());
      $$('input', f).forEach((x) => x.setAttribute('aria-invalid', bad.includes(x)));
      if (bad.length) { msg.textContent = 'Please add your name, email and city so we can plan delivery.'; bad[0].focus(); return; }
      msg.textContent = 'Thank you. We will email you within one working day to confirm your order and payment.';
      f.querySelector('button').disabled = true;
    });
    render();
  }

  // ---------- forms with inline validation (individual order, contact) ----------
  $$('[data-form]').forEach((f) => {
    const msg = $('[data-form-msg]', f);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      $$('[required]', f).forEach((x) => {
        const ok = x.checkValidity();
        x.setAttribute('aria-invalid', !ok);
        const err = $(`#${x.id}-err`);
        if (err) err.textContent = ok ? '' : (x.type === 'email' ? 'Enter an email like name@domain.com' : 'This field is needed');
        if (!ok && !first) first = x;
      });
      if (first) { first.focus(); msg.textContent = ''; return; }
      msg.textContent = f.dataset.ok;
      f.reset();
    });
  });

  // ---------- portfolio: filter chips over a static grid ----------
  if (page === 'portfolio') {
    $$('[data-room]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-room]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('[data-kind]').forEach((t) => { t.hidden = b.dataset.room !== 'all' && t.dataset.kind !== b.dataset.room; });
    }));
  }
})();
