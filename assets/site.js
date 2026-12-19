// 김민수 포트폴리오 — 목록 미리보기 · 세로 머리글 · 확대 보기 · 연출
// 연출은 <html class="motion"> 일 때만(머리의 한 줄 스크립트가 「움직임 줄이기」 설정을 보고 붙인다)
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const MOTION = root.classList.contains('motion') && !!Element.prototype.animate;
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const PLOT = 'cubic-bezier(.65, 0, .35, 1)';

  // ── 표지 기동 — 폰트가 오면(최대 0.7초) 지면선 · 글자 · 사진을 한 번에 연다
  if (MOTION) {
    let booted = false;
    const boot = () => { if (!booted) { booted = true; requestAnimationFrame(() => root.classList.add('booted')); } };
    const t = setTimeout(boot, 700);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { clearTimeout(t); boot(); });
  }

  // ── 상단 막대 밑줄 · 세로 머리글 진행 막대
  const bar = $('.bar');
  const railFill = $('.rail__bar i');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      bar.classList.toggle('is-scrolled', window.scrollY > 8);
      if (railFill) {
        const max = root.scrollHeight - window.innerHeight;
        railFill.style.transform = 'scaleY(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ')';
      }
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ── 목록 — 줄에 올리면 오른쪽 라이트 테이블에 새 그림이 왼쪽부터 그려진다
  const rows = $$('.row');
  const frames = $$('.view__frame img');
  const meta = $('.view__meta');
  let zTop = 1;
  let onIdx = -1;
  const show = (row, animate) => {
    const i = rows.indexOf(row);
    if (i === onIdx) return;
    onIdx = i;
    rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
    const f = frames[i];
    if (f) {
      f.style.zIndex = String(++zTop);
      if (MOTION && animate) f.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 560, easing: PLOT });
    }
    if (meta) {
      meta.innerHTML = '';
      [['Site', row.dataset.site], ['Program', row.dataset.program]].forEach(([k, v]) => {
        if (!v) return;
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd'); dd.textContent = v;
        meta.append(dt, dd);
      });
      if (MOTION && animate) meta.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
    }
  };
  const list = $('.index__list');
  list?.addEventListener('mouseenter', () => frames.forEach((f) => { f.loading = 'eager'; }), { once: true });
  rows.forEach((r) => {
    r.addEventListener('mouseenter', () => show(r, true));
    r.addEventListener('focus', () => show(r, true));
  });
  if (rows.length) show(rows[0], false);

  // ── 세로 머리글 · 상단 메뉴 현재 위치 — 화면 가운데 줄을 지나는 칸을 읽는다
  const railT = $('.rail__t');
  const railN = $('.rail__n');
  const nav = $('.bar__nav');
  const navLinks = $$('.bar__nav > a, .bar__drop > a');
  const subLinks = $$('.bar__sub a');
  const ink = document.createElement('span');
  ink.className = 'bar__ink';
  ink.setAttribute('aria-hidden', 'true');
  nav?.append(ink);
  const moveInk = () => {
    const a = navLinks.find((x) => x.classList.contains('is-on'));
    if (!a) { ink.style.opacity = '0'; return; }
    ink.style.opacity = '1';
    ink.style.transform = 'translateX(' + (a.getBoundingClientRect().left - nav.getBoundingClientRect().left) + 'px) scaleX(' + a.offsetWidth + ')';
  };

  // ── Work 서브탭 — 누르면 닫고, 마우스 · 포커스가 떠나면 다시 열 수 있게
  const drop = $('.bar__drop');
  if (drop) {
    $$('a', drop).forEach((a) => a.addEventListener('click', () => { a.blur(); drop.classList.add('is-shut'); }));
    const reopen = (e) => { if (!drop.contains(e.relatedTarget)) drop.classList.remove('is-shut'); };
    drop.addEventListener('mouseleave', () => drop.classList.remove('is-shut'));
    drop.addEventListener('focusin', reopen);
    drop.addEventListener('focusout', reopen);
    drop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { drop.classList.add('is-shut'); $('a', drop).focus(); } });
  }
  window.addEventListener('resize', moveInk);
  document.fonts?.ready.then(moveInk);

  const swap = (node, text) => {
    if (!node || node.textContent === text) return;
    if (!MOTION) { node.textContent = text; return; }
    node.getAnimations().forEach((a) => a.cancel());
    const out = node.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' });
    out.onfinish = () => {
      node.textContent = text;
      out.cancel();
      node.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    };
  };
  let current = null;
  const setRail = (el) => {
    if (!el || el === current) return;
    current = el;
    swap(railT, el.dataset.rail);
    swap(railN, el.dataset.sheet ? '.' + el.dataset.sheet : '');
    const sec = el.closest('[data-nav]')?.dataset.nav;
    navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + sec));
    const pid = el.closest('.project')?.id;
    subLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + pid));
    moveInk();
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) setRail(e.target); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    $$('[data-rail]').forEach((m) => io.observe(m));
  }

  // ── 스크롤 등장 — 함께 들어온 것끼리 위에서 아래 · 왼쪽에서 오른쪽 차례로
  //   도면(흰 바탕) = 플로터처럼 왼쪽부터 · 투시도 · 사진 = 셔터처럼 아래부터 · 줄 = 자를 대고 긋듯
  if (MOTION && 'IntersectionObserver' in window) {
    $$('.p-hero .zoom').forEach((z) => { z.dataset.rv = 'hero'; });
    $$('.zoom').forEach((z) => { if (!z.dataset.rv) z.dataset.rv = z.classList.contains('zoom--clear') ? 'plot' : 'shutter'; });
    $$('.p-title').forEach((t) => { t.innerHTML = '<span class="rise">' + t.innerHTML + '</span>'; t.dataset.rv = 'rise'; });
    $$('.sec-head, .p-head, .blk-t, .strat > div, .cv h3').forEach((el) => { el.dataset.rvl = ''; });
    const UP = [
      '.sec-head h2', '.sec-head .cap', '.p-head__no', '.p-sub', '.p-head__txt > *',
      '.blk-t h3', '.blk-t h4', '.prose', '.quote', '.notes li', '.strat > div', '.legend',
      '.row', '.cv section', '.etc-list li', '.etc__h', '.about__lead', '.about__pic figcaption',
      'figcaption', '.contact__main > *', '.contact__sig', '.foot',
    ].join(',');
    $$(UP).forEach((el) => {
      if (el.dataset.rv) return;
      if (el.parentElement.closest('[data-rv]')) return; // 이미 움직이는 덩어리 안이면 덩어리째 움직인다
      el.dataset.rv = 'up';
    });
    $$('.zoning').forEach((zn) => { zn.dataset.rv = 'stack'; });
    $$('.about__pic img').forEach((im) => { im.dataset.rv = 'pic'; });

    const pos = (el) => { const r = el.getBoundingClientRect(); return r.top * 4 + r.left; };
    const reveal = new IntersectionObserver((ents) => {
      const ins = ents.filter((e) => e.isIntersecting).map((e) => e.target).sort((a, b) => pos(a) - pos(b));
      ins.forEach((el, i) => {
        el.style.setProperty('--i', String(Math.min(i, 8)));
        if (el.dataset.rv === 'stack') {
          // 층별 조닝 — 1층부터 위로 쌓인다
          const fl = [...el.children];
          fl.forEach((f, k) => f.style.setProperty('--i', String(fl.length - 1 - k)));
        }
        el.classList.add('is-in');
        reveal.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    $$('[data-rv], [data-rvl]').forEach((el) => reveal.observe(el));
  }

  // ── 확대 보기 — 누른 그림이 그 자리에서 커지고, 닫으면 제자리로 돌아간다
  //   맞춤 ↔ 1:1(끌어서 이동) · ← → 같은 프로젝트 안에서
  const dlg = $('.lb');
  const stage = $('.lb__stage', dlg);
  const big = $('img', stage);
  const bg = $('.lb__bg', dlg);
  const chrome = [$('.lb__bar', dlg), ...$$('.lb__nav', dlg)];
  const capTag = $('.lb__cap .tag', dlg);
  const capTxt = $('.lb__cap span:last-child', dlg);
  const cnt = $('.cnt', dlg);
  const btn1x = $('[data-act="1x"]', dlg);
  let group = [];
  let idx = 0;
  let full = { src: '', w: 0, h: 0 };
  let busy = false;

  const zooms = $$('.zoom');
  const groupOf = (z) => z.closest('[data-group]')?.dataset.group || 'all';
  const thumbOf = (z) => $('img', z);

  // 원본 크기는 <img width height> 에 적혀 있다 — 가벼운 판을 띄운 동안에도 1:1 판정이 맞다
  function checkZoom() {
    const r = big.getBoundingClientRect();
    if (!r.width) return;
    const can = full.w > r.width * 1.15 || full.h > r.height * 1.15;
    btn1x.disabled = !can;
    stage.classList.toggle('no-zoom', !can);
  }

  const render = (first) => {
    const z = group[idx];
    const img = thumbOf(z);
    set1x(false);
    full = { src: img.src, w: +img.getAttribute('width') || 0, h: +img.getAttribute('height') || 0 };
    // 먼저 이미 받아 둔 가벼운 판(즉시) → 원본이 오면 바꾼다
    big.src = first || img.currentSrc || full.src;
    big.alt = img.alt;
    if (big.src !== full.src) {
      const want = full.src;
      const pre = new Image();
      pre.src = want;
      pre.decode().then(() => { if (full.src === want && dlg.open) big.src = want; }).catch(() => {});
    }
    capTag.textContent = z.dataset.tag || '';
    capTag.hidden = !z.dataset.tag;
    capTxt.textContent = z.dataset.cap || img.alt;
    cnt.textContent = (idx + 1) + ' / ' + group.length;
    requestAnimationFrame(checkZoom);
  };

  const rectToTransform = (from) => {
    const r1 = big.getBoundingClientRect();
    if (!from || !r1.width || !from.width) return null;
    return 'translate(' + (from.left - r1.left) + 'px, ' + (from.top - r1.top) + 'px) scale(' + (from.width / r1.width) + ', ' + (from.height / r1.height) + ')';
  };
  const fade = (el, from, to, opt) => el.animate([{ opacity: from }, { opacity: to }], Object.assign({ fill: 'both' }, opt));
  const settle = (anims) => Promise.allSettled(anims.map((a) => a.finished));
  const clearAnims = () => [bg, big, ...chrome].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

  const open = async (z) => {
    if (busy || dlg.open) return;
    const g = groupOf(z);
    group = zooms.filter((x) => groupOf(x) === g);
    idx = group.indexOf(z);
    const thumb = thumbOf(z);
    const from = thumb.getBoundingClientRect();
    render(thumb.currentSrc || thumb.src);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    root.classList.add('lb-open');
    if (!MOTION) return;
    busy = true;
    big.style.opacity = '0';
    try { await big.decode(); } catch (e) { /* 못 풀어도 그냥 띄운다 */ }
    big.style.opacity = '';
    const t = rectToTransform(from);
    const anims = [fade(bg, 0, 1, { duration: 340, easing: 'ease-out' })];
    chrome.forEach((c) => anims.push(fade(c, 0, 1, { duration: 260, delay: 160, easing: 'ease-out' })));
    anims.push(t ? big.animate([{ transform: t }, { transform: 'none' }], { duration: 560, easing: EASE })
                 : fade(big, 0, 1, { duration: 260 }));
    await settle(anims);
    clearAnims();
    busy = false;
  };

  const close = async () => {
    if (!dlg.open || busy) return;
    if (!MOTION) { dlg.close(); return; }
    busy = true;
    const thumb = thumbOf(group[idx]);
    const tr = thumb.getBoundingClientRect();
    const inView = tr.width > 0 && tr.bottom > 0 && tr.top < window.innerHeight;
    const anims = [fade(bg, 1, 0, { duration: 320, easing: 'ease-in' })];
    chrome.forEach((c) => anims.push(fade(c, 1, 0, { duration: 140 })));
    const t = inView && !stage.classList.contains('is-1x') ? rectToTransform(tr) : null;
    anims.push(t ? big.animate([{ transform: 'none' }, { transform: t }], { duration: 440, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' })
                 : fade(big, 1, 0, { duration: 200 }));
    await settle(anims);
    dlg.close();
  };
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('close', () => {
    clearAnims();
    busy = false;
    root.classList.remove('lb-open');
    group[idx]?.focus({ preventScroll: true });
  });

  const step = async (d) => {
    if (group.length < 2 || busy) return;
    const next = (idx + d + group.length) % group.length;
    if (!MOTION) { idx = next; render(); return; }
    busy = true;
    await big.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-d * 28) + 'px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    idx = next;
    render();
    try { await big.decode(); } catch (e) { /* 다음 그림이 아직이면 받는 대로 */ }
    big.getAnimations().forEach((a) => a.cancel());
    await big.animate([{ opacity: 0, transform: 'translateX(' + (d * 28) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE }).finished.catch(() => {});
    busy = false;
  };

  function set1x(on, cx, cy) {
    if (on && big.src !== full.src) big.src = full.src; // 1:1 은 늘 원본
    stage.classList.toggle('is-1x', on);
    btn1x.setAttribute('aria-pressed', String(on));
    if (on) {
      // 누른 자리가 화면 가운데로 오게
      requestAnimationFrame(() => {
        const fx = cx ?? 0.5, fy = cy ?? 0.5;
        stage.scrollLeft = full.w * fx - stage.clientWidth / 2;
        stage.scrollTop = full.h * fy - stage.clientHeight / 2;
      });
    }
  }

  zooms.forEach((z) => {
    z.setAttribute('role', 'button');
    z.setAttribute('tabindex', '0');
    if (!z.getAttribute('aria-label')) z.setAttribute('aria-label', '크게 보기: ' + (z.dataset.cap || thumbOf(z).alt));
    z.addEventListener('click', () => open(z));
    z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(z); } });
  });
  window.addEventListener('resize', () => { if (dlg.open) checkZoom(); });

  big.addEventListener('click', (e) => {
    if (busy || stage.classList.contains('is-1x') || stage.classList.contains('no-zoom')) return;
    e.stopPropagation();
    const r = big.getBoundingClientRect();
    set1x(true, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });
  btn1x.addEventListener('click', () => { if (!btn1x.disabled) set1x(!stage.classList.contains('is-1x')); });
  $('[data-act="close"]', dlg).addEventListener('click', close);
  $('[data-act="prev"]', dlg).addEventListener('click', () => step(-1));
  $('[data-act="next"]', dlg).addEventListener('click', () => step(1));
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && !stage.classList.contains('is-1x')) step(-1);
    else if (e.key === 'ArrowRight' && !stage.classList.contains('is-1x')) step(1);
    else if ((e.key === 'z' || e.key === 'Z' || e.key === '1') && !btn1x.disabled) set1x(!stage.classList.contains('is-1x'));
  });

  // 1:1 에서 끌어서 이동(마우스) — 터치는 기본 스크롤을 쓴다
  let drag = null;
  let lastMoved = false;
  stage.addEventListener('pointerdown', (e) => {
    lastMoved = false;
    if (!stage.classList.contains('is-1x') || e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop, moved: false };
    stage.classList.add('is-drag');
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    stage.scrollLeft = drag.l - dx;
    stage.scrollTop = drag.t - dy;
  });
  const endDrag = () => {
    if (!drag) return;
    lastMoved = drag.moved;
    drag = null;
    stage.classList.remove('is-drag');
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', () => { drag = null; stage.classList.remove('is-drag'); });

  // 1:1 에서 끌지 않고 누르기만 하면 맞춤으로 · 맞춤에서 그림 밖 바탕을 누르면 닫기
  stage.addEventListener('click', (e) => {
    if (stage.classList.contains('is-1x')) { if (!lastMoved) set1x(false); return; }
    if (e.target === stage) close();
  });

  // ── 연락처 복사
  $$('.copy').forEach((b) => {
    b.addEventListener('click', async () => {
      const text = b.dataset.copy;
      const label = b.textContent;
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = '복사됨';
      } catch {
        const t = document.getElementById(b.dataset.target);
        if (t) { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        b.textContent = '선택됨';
      }
      b.classList.add('is-done');
      setTimeout(() => { b.textContent = label; b.classList.remove('is-done'); }, 1600);
    });
  });
})();
