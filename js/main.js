/* ==========================================================================
   MAISON VALOIR — storefront interactions
   Vanilla JS, no dependencies. Cart & wishlist persist in localStorage.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const money = (n) => '$' + Number(n).toLocaleString('en-US');
  const pad2 = (n) => String(n).padStart(2, '0');
  const escapeHTML = (str) => String(str).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage unavailable */ }
    }
  };

  /* ---------- Icons (for JS-rendered markup) ---------- */
  const ICONS = {
    heart: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.3-4.5-7.3-9.9A4.2 4.2 0 0 1 12 7.7a4.2 4.2 0 0 1 7.3 2.7c0 5.4-7.3 9.9-7.3 9.9Z"/></svg>',
    plus: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>'
  };

  /* ---------- Catalogue ---------- */
  const CAT_LABEL = { women: 'Women', men: 'Men', accessories: 'Accessories' };

  const PRODUCTS = [
    {
      id: 'aurelia-wool-coat',
      name: 'Aurelia Wool Coat',
      category: 'women',
      price: 890,
      badge: 'Icon',
      img: 'assets/img/coat-blush.jpg',
      pos: '50% 24%',
      alt: 'A woman in a soft blush wool overcoat and paisley silk scarf walking through an arched stone colonnade',
      colors: [
        { name: 'Blush', hex: '#E3B7B0' },
        { name: 'Camel', hex: '#B08A5A' },
        { name: 'Ink', hex: '#1F1D1A' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      desc: 'Cut from double-faced Italian virgin wool with hand-finished seams, the Aurelia falls just below the knee and drapes with quiet weight. A coat designed to be worn for decades, not seasons.',
      care: '100% virgin wool woven in Biella, Italy. Double-faced and hand-stitched. Dry clean only. Made in Italy.'
    },
    {
      id: 'fleur-wrap-dress',
      name: 'Fleur Wrap Dress',
      category: 'women',
      price: 395,
      badge: 'New',
      img: 'assets/img/product-dress.jpg',
      pos: '50% 45%',
      alt: 'Model wearing a cream wrap dress hand-printed with red roses by the sea',
      colors: [
        { name: 'Ivory Bloom', hex: '#EFE6DA' },
        { name: 'Rosewood', hex: '#9C5A55' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      desc: 'A fluid wrap silhouette in washed silk-blend crêpe, hand-finished with wild roses. The self-tie waist and softly ruffled hem make it as at home by the sea as at a long summer table.',
      care: '72% silk, 28% viscose crêpe. Hand wash cold or dry clean. Made in Italy.'
    },
    {
      id: 'serena-halter-jumpsuit',
      name: 'Serena Halter Jumpsuit',
      category: 'women',
      price: 420,
      img: 'assets/img/product-jumpsuit.jpg',
      pos: '50% 30%',
      alt: 'Model in a teal satin halter jumpsuit standing against an urban backdrop',
      colors: [
        { name: 'Petrol', hex: '#1F6F78' },
        { name: 'Noir', hex: '#1B1A19' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      desc: 'Liquid satin with a plunging wrap halter and a defined waist, the Serena skims the body and falls into wide, fluid legs. One piece, entirely effortless — for evenings that run late.',
      care: '100% satin-finish viscose. Dry clean recommended. Made in Portugal.'
    },
    {
      id: 'rosewood-satin-trouser',
      name: 'Rosewood Satin Trouser',
      category: 'women',
      price: 210,
      badge: 'New',
      img: 'assets/img/product-trouser.jpg',
      pos: '50% 40%',
      alt: 'Blush satin cargo trousers with utility pockets and gathered cuffs worn by a model',
      colors: [
        { name: 'Rosewood', hex: '#D8A79B' },
        { name: 'Pearl', hex: '#EFE9E1' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      desc: 'High-waisted satin crêpe trousers with soft utility pockets and gathered cuffs. Cut for ease, finished with a fluid drape that moves between day and evening.',
      care: '100% recycled satin crêpe. Machine wash delicate, cool iron. Made in Portugal.'
    },
    {
      id: 'riviera-fringed-poncho',
      name: 'Riviera Fringed Poncho',
      category: 'women',
      price: 248,
      badge: 'Limited',
      img: 'assets/img/product-poncho.jpg',
      pos: '50% 45%',
      alt: 'Cream hand-crocheted poncho with a long knotted fringe hanging from a wooden hanger',
      colors: [
        { name: 'Crème', hex: '#EFE5D2' },
        { name: 'Sand', hex: '#D6C3A3' }
      ],
      sizes: ['One Size'],
      desc: 'Hand-crocheted from organic cotton over three days, with a hand-knotted fringe that softens with every wear. Layered over silk or swimwear, it is the essence of unhurried summers.',
      care: '100% GOTS-certified organic cotton. Hand wash cold, dry flat. Handmade in Marrakech.'
    },
    {
      id: 'cote-stripe-sundress',
      name: 'Côte Stripe Sundress',
      category: 'women',
      price: 265,
      img: 'assets/img/product-sundress.jpg',
      pos: '50% 30%',
      alt: 'Model in a blue-and-white striped off-shoulder sundress standing before a turquoise door',
      colors: [
        { name: 'Azure Stripe', hex: '#A9BFD0' },
        { name: 'Sand Stripe', hex: '#D9C7B4' }
      ],
      sizes: ['XS', 'S', 'M', 'L'],
      desc: 'An off-shoulder cotton smock in airy blue-and-white ticking stripe, with tie sleeves and a loose, sun-drunk silhouette. Made for harbour lunches and long, bright afternoons.',
      care: '100% cotton seersucker. Machine wash cold, line dry. Made in Portugal.'
    },
    {
      id: 'noir-tailored-suit',
      name: 'Noir Tailored Suit',
      category: 'men',
      price: 1180,
      img: 'assets/img/product-suit.jpg',
      pos: '50% 35%',
      alt: 'Man in a black tailored suit adjusting his tie against a soft grey backdrop',
      colors: [
        { name: 'Noir', hex: '#1D1C1A' },
        { name: 'Midnight', hex: '#1F2B47' },
        { name: 'Slate', hex: '#555B63' }
      ],
      sizes: ['46', '48', '50', '52', '54'],
      desc: 'Our signature two-piece, cut from a mid-weight Italian wool blend with a half-canvas construction and a clean, modern shoulder. Jacket and trousers are finished by hand in Naples.',
      care: '98% virgin wool, 2% elastane. Half-canvas construction. Dry clean only. Made in Italy.'
    },
    {
      id: 'onyx-cotton-overshirt',
      name: 'Onyx Cotton Overshirt',
      category: 'men',
      price: 340,
      badge: 'New',
      img: 'assets/img/product-overshirt.jpg',
      pos: '50% 50%',
      alt: 'Close-up of a man in an onyx black overshirt and wristwatch in warm evening light',
      colors: [
        { name: 'Onyx', hex: '#23231F' },
        { name: 'Moss', hex: '#4F5546' },
        { name: 'Stone', hex: '#B7AE9F' }
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      desc: 'A versatile shirt-jacket in brushed organic cotton twill, with a soft collar, hidden button placket and room for a knit beneath. Wears like a jacket, feels like a favourite shirt.',
      care: '100% organic cotton twill, garment-dyed. Machine wash cold. Made in Portugal.'
    },
    {
      id: 'marlow-leather-biker',
      name: 'Marlow Leather Biker',
      category: 'men',
      price: 1290,
      badge: 'Limited',
      img: 'assets/img/product-biker.jpg',
      pos: '50% 30%',
      alt: 'Man in a black leather biker jacket and sunglasses crouching on a rooftop ledge',
      colors: [
        { name: 'Noir', hex: '#1B1B1B' },
        { name: 'Espresso', hex: '#4A3529' }
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      desc: 'A modern take on the classic biker, crafted from vegetable-tanned lambskin that softens and patinas with every wear. Asymmetric zip, silver hardware, zero compromise.',
      care: '100% vegetable-tanned lambskin. Professional leather clean only. Made in Spain.'
    },
    {
      id: 'essential-french-terry-sweatshirt',
      name: 'Essential French Terry Sweatshirt',
      category: 'men',
      price: 135,
      img: 'assets/img/product-sweatshirt.jpg',
      pos: '50% 50%',
      alt: 'White crewneck sweatshirt styled with grey jeans and canvas trainers in a flat lay',
      colors: [
        { name: 'Chalk', hex: '#F1EEE8' },
        { name: 'Heather Grey', hex: '#A8A6A2' },
        { name: 'Ink', hex: '#232323' }
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      desc: 'The foundation of a considered wardrobe: heavyweight 420gsm French terry, a relaxed set-in sleeve and a ribbed collar that holds its shape wash after wash.',
      care: '85% organic cotton, 15% recycled polyester. Machine wash cold, dry flat. Made in Portugal.'
    },
    {
      id: 'artisan-leather-boot',
      name: 'Artisan Leather Boot',
      category: 'accessories',
      price: 465,
      badge: 'Handmade',
      img: 'assets/img/product-boots.jpg',
      pos: '50% 55%',
      alt: 'Pair of dark brown leather lace-up boots lit dramatically against a dark background',
      colors: [
        { name: 'Espresso', hex: '#4A3327' },
        { name: 'Black', hex: '#1C1B1A' },
        { name: 'Cognac', hex: '#9A5B2E' }
      ],
      sizes: ['40', '41', '42', '43', '44', '45'],
      desc: 'Goodyear-welted boots in full-grain calf leather, burnished by hand and built on a sturdy stacked heel. A resoleable companion for wet pavements and long walks home.',
      care: 'Full-grain calf leather upper, leather lining, rubber sole. Goodyear welted — fully resoleable. Made in Tuscany.'
    },
    {
      id: 'highland-lambswool-scarf',
      name: 'Highland Lambswool Scarf',
      category: 'accessories',
      price: 165,
      img: 'assets/img/product-scarf.jpg',
      pos: '12% 50%',
      alt: 'Highland check lambswool scarf styled with tan leather brogues, a watch and grey wool trousers',
      colors: [
        { name: 'Highland Check', hex: '#C9B79C' },
        { name: 'Forest', hex: '#3F4A3C' }
      ],
      sizes: ['One Size'],
      desc: 'Woven in a historic Scottish mill from soft lambswool in a heritage check — camel, ink and a line of vermilion. Generously sized to wrap twice against the cold.',
      care: '100% lambswool. Woven in Scotland. Dry clean or hand wash cool.'
    }
  ];

  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const FREE_SHIPPING = 300;

  /* ---------- State ---------- */
  const state = {
    cart: store.get('valoir.cart.v1', []),
    wishlist: store.get('valoir.wishlist.v1', []),
    filter: 'all'
  };
  if (!Array.isArray(state.cart)) state.cart = [];
  if (!Array.isArray(state.wishlist)) state.wishlist = [];
  state.cart = state.cart.filter((it) => it && productById(it.id) && Number(it.qty) > 0);
  state.wishlist = state.wishlist.filter((id) => productById(id));

  /* ---------- DOM references ---------- */
  const siteTop = $('#siteTop');
  const scrim = $('#scrim');
  const toTopBtn = $('#toTop');
  const toastsEl = $('#toasts');
  const grid = $('#productGrid');
  const gridStatus = $('#gridStatus');
  const emptyState = $('#emptyState');
  const filterButtons = $$('.filter');
  const savedCountEl = $('#savedCount');

  const bagDrawer = $('#bagDrawer');
  const bagOpenBtn = $('#bagOpen');
  const bagCountEl = $('#bagCount');
  const bagTitleCount = $('#bagTitleCount');
  const bagItemsEl = $('#bagItems');
  const bagEmptyEl = $('#bagEmpty');
  const bagFootEl = $('#bagFoot');
  const bagSubtotalEl = $('#bagSubtotal');
  const shipMeter = $('#shipMeter');
  const shipMessage = $('#shipMessage');
  const shipFill = $('#shipFill');
  const checkoutNote = $('#checkoutNote');

  const wishCountEl = $('#wishCount');

  const mobileMenu = $('#mobileMenu');
  const menuOpenBtn = $('#menuOpen');

  const searchPanel = $('#searchPanel');
  const searchOpenBtn = $('#searchOpen');
  const searchForm = $('#searchForm');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');

  const quickView = $('#quickView');
  const qvImg = $('#qvImg');
  const qvBadge = $('#qvBadge');
  const qvCategory = $('#qvCategory');
  const qvName = $('#qvName');
  const qvPrice = $('#qvPrice');
  const qvDesc = $('#qvDesc');
  const qvColors = $('#qvColors');
  const qvColorName = $('#qvColorName');
  const qvSizes = $('#qvSizes');
  const qvError = $('#qvError');
  const qvCare = $('#qvCare');
  const qvAdd = $('#qvAdd');
  const qvAddPrice = $('#qvAddPrice');
  const sizeGuideBtn = $('#sizeGuideBtn');
  const sizeGuide = $('#sizeGuide');

  const overlays = { bag: bagDrawer, menu: mobileMenu, search: searchPanel, quick: quickView };
  let activeOverlay = null;
  let lastFocused = null;

  /* ---------- Toasts ---------- */
  function toast(message) {
    while (toastsEl.children.length >= 3) toastsEl.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = ICONS.check + '<span></span>';
    el.querySelector('span').textContent = message;
    toastsEl.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('is-leaving');
      window.setTimeout(() => el.remove(), 420);
    }, 2800);
  }

  /* ---------- Overlay manager (bag, menu, search, quick view) ---------- */
  function openOverlay(name) {
    if (activeOverlay === name) return;
    const el = overlays[name];
    if (!el) return;

    if (activeOverlay) {
      // Swap overlays without losing the original focus target
      overlays[activeOverlay].classList.remove('is-open');
      overlays[activeOverlay].setAttribute('aria-hidden', 'true');
    } else {
      lastFocused = document.activeElement;
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.setProperty('--sbw', Math.max(0, sbw) + 'px');
      document.body.classList.add('no-scroll');
      scrim.classList.add('is-visible');
    }

    activeOverlay = name;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    if (name === 'menu') menuOpenBtn.setAttribute('aria-expanded', 'true');
    window.clearInterval(heroTimer);

    const focusTarget = el.querySelector('[data-autofocus]') || el.querySelector('button, a[href], input, [tabindex]');
    window.setTimeout(() => {
      if (activeOverlay === name && focusTarget) {
        try { focusTarget.focus({ preventScroll: true }); } catch (err) { /* noop */ }
      }
    }, 90);
  }

  function closeOverlay() {
    if (!activeOverlay) return;
    const el = overlays[activeOverlay];
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (activeOverlay === 'menu') menuOpenBtn.setAttribute('aria-expanded', 'false');
    if (activeOverlay === 'search') {
      searchInput.value = '';
      searchResults.innerHTML = '';
    }
    activeOverlay = null;
    scrim.classList.remove('is-visible');
    document.body.classList.remove('no-scroll');
    if (lastFocused && document.contains(lastFocused)) {
      try { lastFocused.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    }
    lastFocused = null;
    restartHeroTimer();
  }

  scrim.addEventListener('click', closeOverlay);

  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close]');
    if (closer) closeOverlay();
  });

  quickView.addEventListener('click', (e) => {
    if (e.target === quickView) closeOverlay();
  });

  document.addEventListener('keydown', (e) => {
    if (!activeOverlay) return;
    if (e.key === 'Escape') { closeOverlay(); return; }
    if (e.key !== 'Tab') return;

    const el = overlays[activeOverlay];
    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])', el)
      .filter((n) => n.offsetParent !== null && !n.closest('[hidden]'));
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const current = document.activeElement;

    if (e.shiftKey && (current === first || !el.contains(current))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !el.contains(current))) {
      e.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && activeOverlay === 'menu') closeOverlay();
  });

  /* ---------- Toast on demo-only links ---------- */
  document.addEventListener('click', (e) => {
    const demo = e.target.closest('a[data-demo]');
    if (demo) {
      e.preventDefault();
      toast('This page is not part of the concept storefront.');
    }
  });

  /* ---------- Announcement rotator ---------- */
  const announceMsgs = $$('.announce__msg');
  let announceIdx = 0;
  if (!reduceMotion && announceMsgs.length > 1) {
    window.setInterval(() => {
      announceMsgs[announceIdx].classList.remove('is-active');
      announceIdx = (announceIdx + 1) % announceMsgs.length;
      announceMsgs[announceIdx].classList.add('is-active');
    }, 4600);
  }

  /* ---------- Header on scroll + back-to-top ---------- */
  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    siteTop.classList.toggle('is-scrolled', y > 40);
    toTopBtn.classList.toggle('is-visible', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior });
  });

  /* ---------- Hero slider ---------- */
  const hero = $('.hero');
  const heroSlides = $$('.hero__slide', hero);
  const heroDots = $$('.hero__dot', hero);
  const heroCurrent = $('#heroCurrent');
  const heroTotal = $('#heroTotal');
  const heroCaption = $('#heroCaption');
  const HERO_DELAY = 7000;
  let heroIndex = 0;
  let heroTimer = null;

  if (heroTotal) heroTotal.textContent = pad2(heroSlides.length);

  function goToSlide(index, userInitiated = false) {
    const total = heroSlides.length;
    heroIndex = ((index % total) + total) % total;

    heroSlides.forEach((slide, i) => {
      const on = i === heroIndex;
      slide.classList.toggle('is-active', on);
      slide.setAttribute('aria-hidden', String(!on));
      if ('inert' in slide) slide.inert = !on;
    });
    heroDots.forEach((dot, i) => {
      const on = i === heroIndex;
      dot.classList.toggle('is-active', on);
      dot.setAttribute('aria-pressed', String(on));
    });
    if (heroCurrent) heroCurrent.textContent = pad2(heroIndex + 1);
    if (heroCaption) heroCaption.textContent = heroSlides[heroIndex].dataset.caption || '';

    if (userInitiated) restartHeroTimer();
  }

  function restartHeroTimer() {
    window.clearInterval(heroTimer);
    if (reduceMotion || activeOverlay || document.hidden) return;
    heroTimer = window.setInterval(() => goToSlide(heroIndex + 1), HERO_DELAY);
  }

  function pauseHero() { window.clearInterval(heroTimer); }

  $('#heroPrev').addEventListener('click', () => goToSlide(heroIndex - 1, true));
  $('#heroNext').addEventListener('click', () => goToSlide(heroIndex + 1, true));
  heroDots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i, true)));

  hero.addEventListener('mouseenter', pauseHero);
  hero.addEventListener('mouseleave', restartHeroTimer);
  hero.addEventListener('focusin', pauseHero);
  hero.addEventListener('focusout', (e) => {
    if (!e.relatedTarget || !hero.contains(e.relatedTarget)) restartHeroTimer();
  });

  // Touch swipe
  let touchStartX = null;
  let touchStartY = null;
  hero.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goToSlide(heroIndex + (dx < 0 ? 1 : -1), true);
    }
    touchStartX = null;
    touchStartY = null;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseHero();
    else restartHeroTimer();
  });

  goToSlide(0);

  /* ---------- Wishlist ---------- */
  const isSaved = (id) => state.wishlist.includes(id);

  function persistWishlist() { store.set('valoir.wishlist.v1', state.wishlist); }

  function syncWishUI(id) {
    const p = productById(id);
    if (!p) return;
    const saved = isSaved(id);
    $$('.wish-btn[data-id="' + id + '"]').forEach((btn) => {
      btn.classList.toggle('is-active', saved);
      btn.setAttribute('aria-pressed', String(saved));
      btn.setAttribute('aria-label', (saved ? 'Remove ' + p.name + ' from saved pieces' : 'Save ' + p.name + ' to saved pieces'));
    });
    updateWishCounts();
  }

  function updateWishCounts() {
    const n = state.wishlist.length;
    wishCountEl.textContent = String(n);
    wishCountEl.hidden = n === 0;
    if (savedCountEl) savedCountEl.textContent = String(n);
  }

  function toggleWish(id) {
    const p = productById(id);
    if (!p) return;
    const idx = state.wishlist.indexOf(id);
    const wasSaved = idx > -1;
    if (wasSaved) state.wishlist.splice(idx, 1);
    else state.wishlist.push(id);
    persistWishlist();
    syncWishUI(id);
    if (wasSaved) toast('Removed ' + p.name + ' from saved pieces');
    else toast('Saved ' + p.name + ' to your pieces');
    if (state.filter === 'saved') renderGrid();
  }

  wishCountEl.parentElement.addEventListener('click', () => {
    setFilter('saved');
    scrollToCollection();
  });

  /* ---------- Product grid ---------- */
  function cardHTML(p, index) {
    const saved = isSaved(p.id);
    const badge = p.badge ? '<span class="badge badge--' + p.badge.toLowerCase() + '">' + p.badge + '</span>' : '';
    const dots = p.colors.slice(0, 3).map((c) =>
      '<span class="color-dot" style="--c:' + c.hex + '" title="' + escapeHTML(c.name) + '"></span>'
    ).join('');
    const posStyle = p.pos ? ' style="object-position:' + p.pos + '"' : '';

    return (
      '<article class="product-card" style="--i:' + index + '">' +
        '<div class="product-card__media-wrap">' +
          '<button class="product-card__media" type="button" data-action="view" data-id="' + p.id + '" aria-label="Quick view — ' + escapeHTML(p.name) + ', ' + money(p.price) + '">' +
            '<img src="' + p.img + '" alt="' + escapeHTML(p.alt) + '" loading="lazy" width="700" height="875"' + posStyle + '>' +
            '<span class="product-card__quick">Quick View ' + ICONS.plus + '</span>' +
          '</button>' +
          badge +
          '<button class="wish-btn' + (saved ? ' is-active' : '') + '" type="button" data-action="wish" data-id="' + p.id + '" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Remove ' + escapeHTML(p.name) + ' from saved pieces' : 'Save ' + escapeHTML(p.name) + ' to saved pieces') + '">' + ICONS.heart + '</button>' +
        '</div>' +
        '<div class="product-card__info">' +
          '<span class="product-card__cat">' + CAT_LABEL[p.category] + '</span>' +
          '<h3 class="product-card__name"><button type="button" data-action="view" data-id="' + p.id + '">' + escapeHTML(p.name) + '</button></h3>' +
          '<span class="product-card__price">' + money(p.price) + '</span>' +
          '<span class="product-card__colors" aria-hidden="true">' + dots + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  function getVisibleProducts() {
    if (state.filter === 'saved') return PRODUCTS.filter((p) => isSaved(p.id));
    if (state.filter === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === state.filter);
  }

  function renderGrid() {
    const items = getVisibleProducts();
    grid.innerHTML = items.map(cardHTML).join('');
    const isEmpty = items.length === 0;
    grid.hidden = isEmpty;
    emptyState.hidden = !isEmpty;

    const label = state.filter === 'saved' ? 'saved pieces' : (state.filter === 'all' ? 'pieces' : CAT_LABEL[state.filter] + ' pieces');
    gridStatus.textContent = isEmpty
      ? 'No ' + label + ' to show.'
      : 'Showing ' + items.length + ' ' + (items.length === 1 ? label.replace(/pieces$/, 'piece') : label) + '.';
  }

  grid.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-action="view"]');
    if (viewBtn) { openQuickView(viewBtn.dataset.id); return; }
    const wishBtn = e.target.closest('[data-action="wish"]');
    if (wishBtn) toggleWish(wishBtn.dataset.id);
  });

  function updateFilterCounts() {
    filterButtons.forEach((btn) => {
      const key = btn.dataset.filter;
      const sup = btn.querySelector('sup');
      if (!sup || key === 'saved') return;
      sup.textContent = String(key === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === key).length);
    });
  }

  function scrollToCollection() {
    const target = $('#collection');
    if (target) target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
  }

  function setFilter(filter) {
    state.filter = filter;
    filterButtons.forEach((btn) => {
      const on = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    renderGrid();
  }

  filterButtons.forEach((btn) => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));

  // Every link that jumps to the collection with a specific filter
  $$('[data-filter-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (activeOverlay) closeOverlay();
      setFilter(link.dataset.filterLink);
      scrollToCollection();
    });
  });

  $('#emptyBrowse').addEventListener('click', () => setFilter('all'));

  /* ---------- Search ---------- */
  function renderSearch(rawQuery) {
    const query = rawQuery.trim();
    if (!query) { searchResults.innerHTML = ''; return; }

    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = PRODUCTS.filter((p) => {
      const haystack = [
        p.name, CAT_LABEL[p.category], p.desc, p.care, p.badge || '',
        p.colors.map((c) => c.name).join(' ')
      ].join(' ').toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });

    if (!hits.length) {
      searchResults.innerHTML = '<li class="search-empty">No pieces found for “' + escapeHTML(query) + '”. Try “coat”, “satin” or “leather”.</li>';
      return;
    }

    searchResults.innerHTML = hits.map((p) => {
      const posStyle = p.pos ? ' style="object-position:' + p.pos + '"' : '';
      return (
        '<li><button type="button" class="search-result" data-id="' + p.id + '">' +
          '<img src="' + p.img + '" alt=""' + posStyle + '>' +
          '<span><span class="search-result__name">' + escapeHTML(p.name) + '</span>' +
          '<span class="search-result__meta">' + CAT_LABEL[p.category] + '</span></span>' +
          '<span class="search-result__price">' + money(p.price) + '</span>' +
        '</button></li>'
      );
    }).join('');
  }

  function openSearch() {
    searchInput.value = '';
    searchResults.innerHTML = '';
    openOverlay('search');
  }

  searchOpenBtn.addEventListener('click', openSearch);

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = searchResults.querySelector('.search-result');
    if (first) openQuickView(first.dataset.id);
  });

  searchInput.addEventListener('input', () => renderSearch(searchInput.value));

  searchResults.addEventListener('click', (e) => {
    const result = e.target.closest('.search-result');
    if (result) openQuickView(result.dataset.id);
  });

  $$('.search-hints button').forEach((btn) => {
    btn.addEventListener('click', () => {
      searchInput.value = btn.dataset.search;
      renderSearch(searchInput.value);
      searchInput.focus();
    });
  });

  /* ---------- Bag / cart ---------- */
  function persistCart() { store.set('valoir.cart.v1', state.cart); }
  const cartCount = () => state.cart.reduce((n, it) => n + it.qty, 0);
  const cartTotal = () => state.cart.reduce((n, it) => {
    const p = productById(it.id);
    return n + (p ? p.price * it.qty : 0);
  }, 0);

  function bagItemHTML(it) {
    const p = productById(it.id);
    if (!p) return '';
    const posStyle = p.pos ? ' style="object-position:' + p.pos + '"' : '';
    const key = escapeHTML(it.key);
    return (
      '<div class="bag-item">' +
        '<img class="bag-item__img" src="' + p.img + '" alt="' + escapeHTML(p.alt) + '"' + posStyle + '>' +
        '<div class="bag-item__info">' +
          '<div class="bag-item__top">' +
            '<div>' +
              '<h3 class="bag-item__name">' + escapeHTML(p.name) + '</h3>' +
              '<p class="bag-item__meta">' + escapeHTML(it.color) + ' · ' + escapeHTML(it.size) + '</p>' +
            '</div>' +
            '<span class="bag-item__price">' + money(p.price * it.qty) + '</span>' +
          '</div>' +
          '<div class="bag-item__bottom">' +
            '<div class="qty" role="group" aria-label="Quantity for ' + escapeHTML(p.name) + '">' +
              '<button type="button" data-bag="dec" data-key="' + key + '" aria-label="Decrease quantity">−</button>' +
              '<span>' + it.qty + '</span>' +
              '<button type="button" data-bag="inc" data-key="' + key + '" aria-label="Increase quantity">+</button>' +
            '</div>' +
            '<button type="button" class="bag-item__remove" data-bag="remove" data-key="' + key + '">Remove</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBag(bump = false) {
    const count = cartCount();
    const total = cartTotal();
    const isEmpty = count === 0;

    bagCountEl.textContent = String(count);
    bagCountEl.hidden = isEmpty;
    if (bump && !isEmpty) {
      bagCountEl.classList.remove('is-bumped');
      void bagCountEl.offsetWidth;
      bagCountEl.classList.add('is-bumped');
    }
    bagTitleCount.textContent = '(' + count + ')';

    bagEmptyEl.hidden = !isEmpty;
    bagFootEl.hidden = isEmpty;
    shipMeter.hidden = isEmpty;
    bagItemsEl.hidden = isEmpty;
    bagItemsEl.innerHTML = state.cart.map(bagItemHTML).join('');
    bagSubtotalEl.textContent = money(total);

    const remaining = Math.max(0, FREE_SHIPPING - total);
    const unlocked = remaining === 0;
    shipMeter.classList.toggle('is-unlocked', unlocked && !isEmpty);
    shipFill.style.width = Math.min(100, (total / FREE_SHIPPING) * 100) + '%';
    if (isEmpty) {
      shipMessage.innerHTML = 'Complimentary shipping on orders over <strong>' + money(FREE_SHIPPING) + '</strong>.';
    } else if (unlocked) {
      shipMessage.innerHTML = '<strong>Complimentary shipping unlocked.</strong> Your order ships on us.';
    } else {
      shipMessage.innerHTML = 'You are <strong>' + money(remaining) + '</strong> away from complimentary shipping.';
    }

    checkoutNote.hidden = true;
  }

  function addToBag(id, size, color, qty = 1) {
    const p = productById(id);
    if (!p) return;
    const key = id + '|' + size + '|' + color;
    const existing = state.cart.find((it) => it.key === key);
    if (existing) existing.qty = Math.min(99, existing.qty + qty);
    else state.cart.push({ key, id, size, color, qty });
    persistCart();
    renderBag(true);
  }

  function changeQty(key, delta) {
    const it = state.cart.find((i) => i.key === key);
    if (!it) return;
    it.qty += delta;
    if (it.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
    persistCart();
    renderBag();
  }

  function removeFromBag(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    persistCart();
    renderBag();
  }

  bagItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bag]');
    if (!btn) return;
    const { bag: action, key } = btn.dataset;
    if (action === 'inc') changeQty(key, 1);
    else if (action === 'dec') changeQty(key, -1);
    else if (action === 'remove') removeFromBag(key);
  });

  bagOpenBtn.addEventListener('click', () => {
    renderBag();
    openOverlay('bag');
  });

  $('#bagEmptyBrowse').addEventListener('click', () => {
    closeOverlay();
    setFilter('all');
    scrollToCollection();
  });

  $('#checkoutBtn').addEventListener('click', () => {
    checkoutNote.hidden = false;
  });

  menuOpenBtn.addEventListener('click', () => openOverlay('menu'));

  /* ---------- Quick view ---------- */
  const qv = { product: null, colorIndex: 0, size: null };

  function openQuickView(id) {
    const p = productById(id);
    if (!p) return;

    qv.product = p;
    qv.colorIndex = 0;
    qv.size = null;

    qvImg.src = p.img;
    qvImg.alt = p.alt;
    qvImg.style.objectPosition = p.pos || '50% 50%';

    if (p.badge) {
      qvBadge.hidden = false;
      qvBadge.textContent = p.badge;
      qvBadge.className = 'badge badge--' + p.badge.toLowerCase();
    } else {
      qvBadge.hidden = true;
    }

    qvCategory.textContent = CAT_LABEL[p.category];
    qvName.textContent = p.name;
    qvPrice.textContent = money(p.price);
    qvDesc.textContent = p.desc;
    qvCare.textContent = p.care;

    qvColors.innerHTML = p.colors.map((c, i) =>
      '<button type="button" class="swatch' + (i === 0 ? ' is-selected' : '') + '" data-color="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + escapeHTML(c.name) + '" style="--c:' + c.hex + '"></button>'
    ).join('');
    qvColorName.textContent = p.colors[0].name;

    qvSizes.innerHTML = p.sizes.map((s) =>
      '<button type="button" class="size-btn" data-size="' + escapeHTML(s) + '" aria-pressed="false">' + escapeHTML(s) + '</button>'
    ).join('');

    qvError.hidden = true;
    sizeGuide.hidden = true;
    sizeGuideBtn.setAttribute('aria-expanded', 'false');
    qvAddPrice.textContent = money(p.price);

    openOverlay('quick');
  }

  $$('[data-quickview]').forEach((btn) => {
    btn.addEventListener('click', () => openQuickView(btn.dataset.quickview));
  });

  qvColors.addEventListener('click', (e) => {
    const swatch = e.target.closest('.swatch');
    if (!swatch || !qv.product) return;
    qv.colorIndex = Number(swatch.dataset.color);
    $$('.swatch', qvColors).forEach((s, i) => {
      const on = i === qv.colorIndex;
      s.classList.toggle('is-selected', on);
      s.setAttribute('aria-pressed', String(on));
    });
    qvColorName.textContent = qv.product.colors[qv.colorIndex].name;
  });

  qvSizes.addEventListener('click', (e) => {
    const btn = e.target.closest('.size-btn');
    if (!btn) return;
    qv.size = btn.dataset.size;
    $$('.size-btn', qvSizes).forEach((s) => {
      const on = s === btn;
      s.classList.toggle('is-selected', on);
      s.setAttribute('aria-pressed', String(on));
    });
    qvError.hidden = true;
  });

  sizeGuideBtn.addEventListener('click', () => {
    const willShow = sizeGuide.hidden;
    sizeGuide.hidden = !willShow;
    sizeGuideBtn.setAttribute('aria-expanded', String(willShow));
  });

  qvAdd.addEventListener('click', () => {
    if (!qv.product) return;
    if (!qv.size) {
      qvError.hidden = false;
      const firstSize = qvSizes.querySelector('.size-btn');
      if (firstSize) firstSize.focus();
      return;
    }
    const colorName = qv.product.colors[qv.colorIndex].name;
    addToBag(qv.product.id, qv.size, colorName, 1);
    closeOverlay();
    openOverlay('bag');
  });

  /* ---------- Client notes carousel ---------- */
  const quoteCarousel = $('#quoteCarousel');
  const quoteSlides = $$('.quote-slide', quoteCarousel);
  const quoteDotsEl = $('#quoteDots');
  const QUOTE_DELAY = 6500;
  let quoteIndex = 0;
  let quoteTimer = null;

  if (quoteSlides.length) {
    quoteDotsEl.innerHTML = quoteSlides.map((_, i) =>
      '<button type="button" class="quote-dot' + (i === 0 ? ' is-active' : '') + '" aria-label="Show testimonial ' + (i + 1) + '"></button>'
    ).join('');
  }
  const quoteDots = $$('.quote-dot', quoteDotsEl);

  function goToQuote(index, userInitiated = false) {
    const total = quoteSlides.length;
    if (!total) return;
    quoteIndex = ((index % total) + total) % total;
    quoteSlides.forEach((slide, i) => {
      const on = i === quoteIndex;
      slide.classList.toggle('is-active', on);
      slide.setAttribute('aria-hidden', String(!on));
    });
    quoteDots.forEach((dot, i) => dot.classList.toggle('is-active', i === quoteIndex));
    if (userInitiated) restartQuoteTimer();
  }

  function restartQuoteTimer() {
    window.clearInterval(quoteTimer);
    if (reduceMotion || activeOverlay || document.hidden) return;
    quoteTimer = window.setInterval(() => goToQuote(quoteIndex + 1), QUOTE_DELAY);
  }

  $('#quotePrev').addEventListener('click', () => goToQuote(quoteIndex - 1, true));
  $('#quoteNext').addEventListener('click', () => goToQuote(quoteIndex + 1, true));
  quoteDots.forEach((dot, i) => dot.addEventListener('click', () => goToQuote(i, true)));

  const testimonialsSection = $('.testimonials');
  testimonialsSection.addEventListener('mouseenter', () => window.clearInterval(quoteTimer));
  testimonialsSection.addEventListener('mouseleave', restartQuoteTimer);
  testimonialsSection.addEventListener('focusin', () => window.clearInterval(quoteTimer));
  testimonialsSection.addEventListener('focusout', (e) => {
    if (!e.relatedTarget || !testimonialsSection.contains(e.relatedTarget)) restartQuoteTimer();
  });

  goToQuote(0);

  /* ---------- Newsletter ---------- */
  const newsletterForm = $('#newsletterForm');
  const newsletterEmail = $('#newsletterEmail');
  const newsletterNote = $('#newsletterNote');
  const NEWSLETTER_DEFAULT_NOTE = newsletterNote.textContent;

  newsletterEmail.addEventListener('input', () => {
    if (newsletterForm.classList.contains('is-error')) {
      newsletterForm.classList.remove('is-error');
      newsletterNote.textContent = NEWSLETTER_DEFAULT_NOTE;
      newsletterNote.className = 'newsletter__note';
    }
  });

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = newsletterEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    if (!valid) {
      newsletterForm.classList.remove('is-error');
      void newsletterForm.offsetWidth; // restart shake
      newsletterForm.classList.add('is-error');
      newsletterNote.textContent = 'Please enter a valid email address — for example, name@example.com';
      newsletterNote.className = 'newsletter__note is-error';
      newsletterEmail.focus();
      return;
    }
    newsletterForm.hidden = true;
    newsletterNote.className = 'newsletter__note is-success';
    newsletterNote.innerHTML = 'Welcome to the Maison. Your 10% welcome code is <strong>VALOIR10</strong> — a confirmation is on its way to ' + escapeHTML(value) + '.';
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Init ---------- */
  updateFilterCounts();
  updateWishCounts();
  renderBag();
  renderGrid();
  onScroll();
  restartHeroTimer();
  restartQuoteTimer();

})();
