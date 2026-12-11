(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Loader ---------- */
  const loader = $('#loader');
  const fill = $('#loaderFill');
  const pct = $('#loaderPct');
  document.body.classList.add('loading');
  let p = 0;
  const finish = () => {
    loader.classList.add('done');
    document.body.classList.remove('loading');
    revealAboveFold();
  };
  if (reduceMotion) {
    finish();
  } else {
    const tick = setInterval(() => {
      p = Math.min(100, p + Math.random() * 18 + 6);
      fill.style.width = p + '%';
      pct.textContent = Math.floor(p) + '%';
      if (p >= 100) { clearInterval(tick); setTimeout(finish, 250); }
    }, 90);
  }

  /* ---------- Clock (IST) ---------- */
  const clock = $('#clock');
  const updateClock = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: false,
    }).format(new Date());
  };
  updateClock();
  setInterval(updateClock, 15000);
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Header + scroll progress ---------- */
  const header = $('#header');
  const bar = $('#scrollProgress');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  const links = $$('.nav-link');
  const sections = links.map(l => $(l.getAttribute('href'))).filter(Boolean);
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObs.observe(s));

  /* ---------- Mobile menu ---------- */
  const toggle = $('#menuToggle');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  function revealAboveFold() {
    $$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), reduceMotion ? 0 : i * 90));
    $$('.reveal').filter(el => !el.closest('.hero')).forEach(el => revealObs.observe(el));
  }

  /* ---------- Typed roles ---------- */
  const typed = $('#typed');
  const roles = ['LLM pipelines', 'multimodal ML models', 'causal analyses', 'forecasting models', 'document intelligence'];
  if (!reduceMotion) {
    let r = 0, i = roles[0].length, deleting = true;
    const step = () => {
      const word = roles[r];
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; r = (r + 1) % roles.length; }
      } else {
        i++;
        if (i >= roles[r].length) { deleting = true; typed.textContent = roles[r]; return setTimeout(step, 1900); }
      }
      typed.textContent = (deleting ? word : roles[r]).slice(0, Math.max(i, 0));
      setTimeout(step, deleting ? 38 : 70);
    };
    setTimeout(step, 2600);
  }

  /* ---------- Hero terminal / pipeline animation ---------- */
  const term = $('#terminal');
  const stages = $$('.stage');
  const script = [
    { s: 0, t: '<span class="dim">$</span> scheduler run --stage collect' },
    { s: 0, t: '<span class="ok">✓</span> rss: english + telugu feeds' },
    { s: 0, t: '<span class="ok">✓</span> scrapers: robots.txt honoured' },
    { s: 1, t: '<span class="dim">→</span> dedup: exact hash + fuzzy title' },
    { s: 1, t: '<span class="warn">↳</span> archived: stale · cap · opinion' },
    { s: 2, t: '<span class="dim">→</span> bedrock: claude-haiku-4.5' },
    { s: 2, t: '<span class="ok">✓</span> tagged: category · age_bucket' },
    { s: 2, t: '<span class="ok">✓</span> variants: EN/TE × A1/A2/B1' },
    { s: 3, t: '<span class="warn">⏸</span> staged as pending → human review' },
    { s: 3, t: '<span class="ok">✓</span> reviewer approved card' },
    { s: 4, t: '<span class="ok">✓</span> published → firestore mirror' },
    { s: 4, t: '<span class="dim">→</span> GET /api/cards · 200 OK' },
  ];
  const MAX_LINES = 9;
  const setStage = n => stages.forEach((el, i) => {
    el.classList.toggle('on', i === n);
    el.classList.toggle('past', i < n);
  });
  if (reduceMotion) {
    term.innerHTML = script.slice(-MAX_LINES).map(l => `<div class="ln">${l.t}</div>`).join('');
    setStage(4);
  } else {
    let k = 0;
    const run = () => {
      if (k === 0) term.innerHTML = '';
      const line = script[k];
      setStage(line.s);
      const div = document.createElement('div');
      div.className = 'ln';
      div.innerHTML = line.t;
      term.appendChild(div);
      while (term.children.length > MAX_LINES) term.removeChild(term.firstChild);
      k++;
      if (k >= script.length) { k = 0; setTimeout(run, 2600); }
      else setTimeout(run, 650);
    };
    setTimeout(run, 1400);
  }

  /* ---------- Project filters ---------- */
  const projects = $$('.project');
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.toggle('active', b === btn));
    const f = btn.dataset.filter;
    projects.forEach(pr => {
      const show = f === 'all' || pr.dataset.tags.split(' ').includes(f);
      pr.classList.toggle('is-hidden', !show);
      if (show) pr.classList.add('in');
    });
  }));

  /* ---------- Custom cursor (desktop only) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    const ring = $('#cursor'), dot = $('#cursorDot');
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx - 2.5}px, ${my - 2.5}px)`;
      document.body.classList.add('has-cursor');
    });
    document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor'));
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      const size = ring.offsetWidth;
      ring.style.transform = `translate(${rx - size / 2}px, ${ry - size / 2}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('a, button, .tags span, .pillar, .bento-card').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  /* ---------- Contact form ----------
     Sent through Formspree (form mpprppap); messages arrive at my email and replies go to the sender.
     If sending fails or takes over 20 s, the visitor gets a link that opens their email app
     with the message already filled in. */
  const TO = 'abhinayrv.15@gmail.com';
  const ENDPOINT = 'https://formspree.io/f/mpprppap';
  const form = $('#contactForm');
  const status = $('#formStatus');
  const button = form.querySelector('button[type="submit"]');
  const mailto = d => `mailto:${TO}?subject=${encodeURIComponent(`Portfolio message from ${d.name}`)}` +
    `&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`)}`;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (d._gotcha) return;
    status.style.color = '';
    status.textContent = 'sending…';
    button.disabled = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: d.name, email: d.email, message: d.message, _subject: `Portfolio message from ${d.name}` }),
        signal: ctrl.signal,
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((out.errors || []).map(x => x.message).join(', ') || res.status);
      form.reset();
      status.textContent = '✓ message sent. I\'ll get back to you soon.';
    } catch {
      status.style.color = 'var(--accent)';
      status.innerHTML = `Couldn't send from here. <a href="${mailto(d)}"><u>Open it in your email app</u></a> or write to ${TO}.`;
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
})();
