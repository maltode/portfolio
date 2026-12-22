/* Листалка каруселей и сторис. Без скрипта ленты всё равно листаются пальцем */
(() => {
  const D = document, tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  D.documentElement.classList.add('js');
  const el = (t, c, a = {}) => { const e = D.createElement(t); if (c) e.className = c; for (const k in a) e.setAttribute(k, a[k]); return e; };
  const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  const zapusk = (box, vid) => {
    const l = box.querySelector('.lenta'), K = [...l.children], N = K.length; let a = 0, b = 0;
    const shag = () => K[1].offsetLeft - K[0].offsetLeft;
    const idti = i => { gruz(i); l.scrollTo({ left: Math.max(0, Math.min(N - 1, i)) * shag(), behavior: tiho ? 'auto' : 'smooth' }); };
    let ryadom = !('IntersectionObserver' in window); // соседние слайды грузим, только когда карусель близко
    const gruz = i => ryadom && K.slice(Math.max(0, i - 1), i + 3).forEach(k => { k.loading = 'eager'; });
    const nazad = el('button', vid === 'tel' ? 'zona l' : 'str l', { type: 'button', 'aria-label': 'Предыдущий' });
    const vpered = el('button', vid === 'tel' ? 'zona r' : 'str r', { type: 'button', 'aria-label': 'Следующий' });
    if (vid !== 'tel') { nazad.innerHTML = ico('l'); vpered.innerHTML = ico('r'); }
    const toch = el('div', vid === 'tel' ? 'pol' : 'toch', { 'aria-hidden': 'true' }); K.forEach(() => toch.append(el('i')));
    const sch = el('div', 'sch', { 'aria-live': 'polite' });
    if (vid === 'tel') box.append(nazad, vpered, toch);
    else { const u = el('div', 'upr'), st = el('div', 'strel'); st.append(nazad, vpered); u.append(sch, toch, st); box.append(u); }
    const minis = vid === 'tel' ? [] : [...(box.parentElement.querySelectorAll('.minis button') || [])];
    minis.forEach((m, i) => m.addEventListener('click', () => idti(i)));
    const vidno = () => {
      const s = shag(), w = l.clientWidth, x = l.scrollLeft, konec = x >= l.scrollWidth - w - 2;
      const skolko = Math.max(1, Math.floor((w + 8) / s)); a = Math.round(x / s); b = Math.min(N - 1, a + skolko - 1); if (konec) { b = N - 1; a = Math.max(0, N - skolko); }
      [...toch.children].forEach((t, i) => t.classList.toggle('on', vid === 'tel' ? i <= a : i >= a && i <= b));
      minis.forEach((m, i) => m.classList.toggle('on', i === a));
      const t = (a === b ? a + 1 : `${a + 1}–${b + 1}`) + ` из ${N}`; if (sch.textContent !== t) sch.textContent = t;
      nazad.disabled = x < 4; if (vid !== 'tel') vpered.disabled = konec; gruz(b);
    };
    const krok = d => { if (vid === 'tel' && d > 0 && a >= N - 1) return idti(0); idti(a + d * (box.classList.contains('k-razvorot') && b > a ? 2 : 1)); };
    nazad.addEventListener('click', () => krok(-1)); vpered.addEventListener('click', () => krok(1));
    l.addEventListener('keydown', e => {
      const h = { ArrowRight: () => krok(1), ArrowLeft: () => krok(-1), Home: () => idti(0), End: () => idti(N - 1) }[e.key];
      if (h) { e.preventDefault(); h(); }
    });
    let kadr; l.addEventListener('scroll', () => { cancelAnimationFrame(kadr); kadr = requestAnimationFrame(vidno); }, { passive: true });
    // мышью можно тянуть, как пальцем
    let x0 = null, s0 = 0;
    if (vid !== 'tel') {
      l.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; s0 = l.scrollLeft; } });
      addEventListener('pointermove', e => { if (x0 !== null) { const d = e.clientX - x0; if (Math.abs(d) > 4) { l.classList.add('tyanut'); l.scrollLeft = s0 - d; } } });
      addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 4) { idti(Math.round(s0 / shag()) + (Math.abs(d) > 48 ? -Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / shag())) : 0)); setTimeout(() => l.classList.remove('tyanut'), 420); } });
    }
    if (!ryadom) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { ryadom = true; gruz(b); o.disconnect(); } }, { rootMargin: '200px 0px' }).observe(box);
    new ResizeObserver(vidno).observe(l);
  };
  D.querySelectorAll('[data-kar]').forEach(b => zapusk(b, 'kar'));
  D.querySelectorAll('[data-tel]').forEach(b => zapusk(b, 'tel'));

  // сцена «из текста вырастают слайды»: один раз, когда блок виден
  const sc = D.querySelector('[data-scena]');
  if (sc && !tiho && 'IntersectionObserver' in window) {
    sc.classList.add('zhdu');
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { sc.classList.remove('zhdu'); io.disconnect(); } }, { threshold: .3 });
    io.observe(sc);
  }
})();
