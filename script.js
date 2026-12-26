/* Portfolio motion layer.
   GSAP + ScrollTrigger are vendored in assets/vendor/.
   If they fail to load, or the visitor prefers reduced motion,
   the page falls back to the simple reveal and shows everything.
   Hidden states are only ever set from JS after GSAP is confirmed. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' &&
                typeof window.ScrollTrigger !== 'undefined';

  if (reduced || !hasGsap) {
    if (!reduced && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.section,footer,.hero-grid').forEach(function (el) {
        el.classList.add('reveal'); io.observe(el);
      });
    }
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('gsap-on');
  var desktop = window.matchMedia('(min-width: 981px)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* Split an element's words into spans, keeping inner tags like <em> and <br>. */
  function splitWords(el) {
    if (!el) return [];
    var words = [];
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); }
            else {
              var s = document.createElement('span');
              s.className = 'w'; s.textContent = part;
              frag.appendChild(s); words.push(s);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    }
    walk(el);
    return words;
  }

  /* ---------- Hero entrance ---------- */
  var heroWords = splitWords(document.querySelector('.hero-main h1'));
  var tl = gsap.timeline({ defaults: { ease: 'back.out(1.7)' } });
  tl.from('header', { y: -24, opacity: 0, duration: 0.6, ease: 'power3.out' })
    .from('.kicker', { x: -34, opacity: 0, duration: 0.55 }, '-=0.25')
    .from(heroWords, {
      yPercent: 115, rotation: 5, opacity: 0,
      duration: 0.95, stagger: 0.07, ease: 'back.out(1.55)'
    }, '-=0.3')
    .from('.lede', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.55')
    .from('.hero-cta > *', { y: 26, opacity: 0, scale: 0.94, duration: 0.6, stagger: 0.1 }, '-=0.45')
    .from('.hero .socials a', { y: 18, opacity: 0, scale: 0.9, duration: 0.5, stagger: 0.07 }, '-=0.4')
    .from('.hero figure', {
      x: desktop ? 56 : 0, y: desktop ? 0 : 36, rotation: 2.5, opacity: 0,
      duration: 1, ease: 'back.out(1.35)'
    }, '-=0.85')
    .from('.proof li', { y: 34, opacity: 0, duration: 0.65, stagger: 0.12 }, '-=0.6');

  /* Accent shapes: slow drift, rotation, scroll parallax. */
  gsap.to('.hero-orb', { y: 26, x: -18, scale: 1.08, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.hero-ring', { rotation: 360, duration: 46, repeat: -1, ease: 'none' });
  gsap.to('.hero figure', {
    y: desktop ? -24 : -12, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-orb', {
    yPercent: 55, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* Circular photo: gentle idle float, 3D tilt follows mouse on desktop. */
  var photo = document.querySelector('.photo-wrap');
  if (photo) {
    gsap.set(photo, { transformPerspective: 900 });
    gsap.to(photo, { y: -10, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.2 });
    if (desktop && finePointer) {
      var tiltX = gsap.quickTo(photo, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      var tiltY = gsap.quickTo(photo, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      photo.addEventListener('mousemove', function (e) {
        var r = photo.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tiltY(px * 16);
        tiltX(-py * 14);
      });
      photo.addEventListener('mouseleave', function () {
        gsap.to(photo, { rotationX: 0, rotationY: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      });
    }
  }

  /* ---------- Section headings ---------- */
  document.querySelectorAll('.shead').forEach(function (head) {
    var words = splitWords(head.querySelector('h2'));
    var st = { trigger: head, start: 'top 86%' };
    gsap.from(head.querySelector('.no'), { x: -28, opacity: 0, duration: 0.55, ease: 'back.out(2)', scrollTrigger: st });
    gsap.from(words, {
      yPercent: 110, rotation: 4, opacity: 0, duration: 0.85,
      stagger: 0.06, ease: 'back.out(1.55)', scrollTrigger: st
    });
    var p = head.querySelector('p');
    if (p) gsap.from(p, { y: 26, opacity: 0, duration: 0.7, delay: 0.15, ease: 'power3.out', scrollTrigger: st });
  });

  /* ---------- Services: alternating slide-in ---------- */
  document.querySelectorAll('.rows article').forEach(function (row, i) {
    var fromX = desktop ? (i % 2 === 0 ? -64 : 64) : 0;
    gsap.from(row, {
      x: fromX, y: desktop ? 0 : 44, opacity: 0, rotation: desktop ? (i % 2 === 0 ? -0.6 : 0.6) : 0,
      duration: 0.9, ease: 'back.out(1.35)',
      scrollTrigger: { trigger: row, start: 'top 90%' }
    });
    gsap.from(row.querySelector('.price strong'), {
      scale: 0.82, opacity: 0, duration: 0.7, delay: 0.18, ease: 'back.out(2.2)',
      scrollTrigger: { trigger: row, start: 'top 90%' }
    });
  });
  gsap.from('.note', {
    y: 20, opacity: 0, duration: 0.6, ease: 'power3.out',
    scrollTrigger: { trigger: '.note', start: 'top 94%' }
  });

  /* ---------- Projects: rise, rotate settle, inner parallax ---------- */
  document.querySelectorAll('.work article').forEach(function (card, i) {
    var endY = desktop && i % 2 === 1 ? 48 : 0; /* keeps the staggered desktop layout */
    gsap.fromTo(card,
      { y: endY + 96, rotation: i % 2 === 0 ? -1.8 : 1.8, opacity: 0 },
      {
        y: endY, rotation: 0, opacity: 1, duration: 1.05, ease: 'back.out(1.25)',
        scrollTrigger: { trigger: card, start: 'top 92%' }
      });
    gsap.fromTo(card.querySelectorAll('.widx,.wout'),
      { y: 22 }, {
        y: -14, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    if (finePointer) {
      card.addEventListener('mouseenter', function () {
        gsap.to(card, { scale: 1.018, duration: 0.45, ease: 'back.out(2)' });
      });
      card.addEventListener('mouseleave', function () {
        gsap.to(card, { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.55)' });
      });
    }
  });

  /* ---------- Process, about, skills, timeline ---------- */
  gsap.from('.steps li', {
    y: 52, scale: 0.93, opacity: 0, duration: 0.8, stagger: 0.13, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.steps', start: 'top 86%' }
  });
  gsap.from('.about-grid .big', {
    y: 40, opacity: 0, duration: 0.85, ease: 'back.out(1.4)',
    scrollTrigger: { trigger: '.about-grid', start: 'top 84%' }
  });
  gsap.from('.about-grid > div > p', {
    y: 28, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.about-grid', start: 'top 84%' }
  });
  gsap.from('.skills div', {
    x: desktop ? -40 : 0, y: desktop ? 0 : 26, opacity: 0,
    duration: 0.7, stagger: 0.12, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.skills', start: 'top 88%' }
  });
  document.querySelectorAll('.timeline li').forEach(function (li) {
    gsap.from(li, {
      x: desktop ? -48 : 0, y: desktop ? 0 : 30, opacity: 0,
      duration: 0.8, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: li, start: 'top 92%' }
    });
  });

  /* ---------- Footer ---------- */
  var footWords = splitWords(document.querySelector('footer h2'));
  gsap.from('.flabel', {
    x: -30, opacity: 0, duration: 0.55, ease: 'back.out(2)',
    scrollTrigger: { trigger: 'footer', start: 'top 82%' }
  });
  gsap.from(footWords, {
    yPercent: 115, rotation: 5, opacity: 0, duration: 0.95, stagger: 0.09,
    ease: 'back.out(1.55)',
    scrollTrigger: { trigger: 'footer', start: 'top 82%' }
  });
  gsap.from('.fbtn', {
    scale: 0.8, opacity: 0, duration: 1.1, delay: 0.25, ease: 'elastic.out(1, 0.5)',
    scrollTrigger: { trigger: 'footer', start: 'top 82%' }
  });
  gsap.from('.frow > *', {
    y: 22, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '.frow', start: 'top 96%' }
  });

  /* ---------- Magnetic buttons + cursor glow (desktop only) ---------- */
  if (finePointer && desktop) {
    document.querySelectorAll('.btn,.fbtn,.hire').forEach(function (btn) {
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.32);
        yTo((e.clientY - r.top - r.height / 2) * 0.42);
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      });
    });

    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    var gx = gsap.quickTo(glow, 'x', { duration: 0.55, ease: 'power3.out' });
    var gy = gsap.quickTo(glow, 'y', { duration: 0.55, ease: 'power3.out' });
    window.addEventListener('mousemove', function (e) {
      gsap.to(glow, { opacity: 1, duration: 0.4, overwrite: 'auto' });
      gx(e.clientX); gy(e.clientY);
    }, { passive: true });
  }

  /* Recalculate trigger positions once fonts and images settle. */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
