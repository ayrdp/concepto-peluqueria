(() => {
  const html = document.documentElement;
  const mov = html.classList.contains('mov');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- entrada saltable: cualquier gesto la termina ---------- */
  if (mov) {
    const salta = () => { html.classList.add('ya'); quita(); };
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const quita = () => evs.forEach(e => removeEventListener(e, salta));
    evs.forEach(e => addEventListener(e, salta, { passive: true, once: true }));
    const bs = $('[data-saltar]'); if (bs) bs.addEventListener('click', salta);
    setTimeout(() => { html.classList.remove('entra'); quita(); }, 1600);
  }

  /* ---------- el nombre llena su columna de lado a lado ---------- */
  const nombre = $('.nombre .raya');
  let rayaMide = () => {};
  const ajusta = () => {
    if (!nombre) return;
    const h1 = nombre.parentElement; h1.style.fontSize = '';
    const quiere = h1.clientWidth, tiene = nombre.offsetWidth;
    if (tiene > 0) h1.style.fontSize = (parseFloat(getComputedStyle(h1).fontSize) * quiere / tiene).toFixed(1) + 'px';
  };
  document.fonts.ready.then(() => { ajusta(); rayaMide(); mide(); marca(); });
  addEventListener('resize', () => { ajusta(); rayaMide(); });

  /* ---------- la raya se mueve: la palabra entera se parte donde la pongas ----------
     dos copias de "Clenxa" recortadas a cada lado de la raya; cada mitad gira como un
     bloque sobre el extremo de arriba de la raya. Al soltar, muelle (inercia y rebote). */
  const raya = $('[data-raya]'), mango = $('[data-mango]'), rPista = $('[data-pista]');
  if (raya && mango) {
    const A = $('.rm--a', raya), B = $('.rm--b', raya), linea = $('.raya__linea', raya), caja = raya.closest('.nombre-caja');
    const txt = A.firstChild;
    const textos = ['', 'raya muy a la izquierda', 'raya a la izquierda', 'raya al medio', 'raya a la derecha', 'raya muy a la derecha'];
    let gaps = [0, 0, 0, 0, 0, 0], W = 1, fs = 100, dx = 0, cortes = 3, tocada = false;
    let x = 0, vx = 0, tx = 0, ab = mov ? 0 : 1, vab = 0, tab = mov ? 0 : 1, ex = 0, vex = 0;
    let arr = false, vel = 0, px = 0, pt = 0, vivo = false, ult = 0;
    const pinta = () => {
      const g = fs * (.016 * ab + .05 * ex), ang = 2.2 * ab + 4 * ex;
      A.style.clipPath = `inset(-40% ${(W - x).toFixed(1)}px -40% -12%)`;
      B.style.clipPath = `inset(-40% -12% -40% ${x.toFixed(1)}px)`;
      A.style.transformOrigin = B.style.transformOrigin = `${x.toFixed(1)}px 0`;
      A.style.transform = `translateX(${(-g).toFixed(2)}px) rotate(${(-ang).toFixed(3)}deg)`;
      B.style.transform = `translateX(${g.toFixed(2)}px) rotate(${ang.toFixed(3)}deg)`;
      linea.style.left = x.toFixed(1) + 'px';
      mango.style.left = (dx + x).toFixed(1) + 'px';
      mango.classList.toggle('izq', x > W * .6);
    };
    const paso = t => {
      const dt = Math.min(.032, Math.max(.001, (t - ult) / 1000)); ult = t;
      if (!arr) { vx += (190 * (tx - x) - 15 * vx) * dt; x += vx * dt; }
      else vel *= Math.pow(.02, dt);
      vab += (140 * (tab - ab) - 11 * vab) * dt; ab += vab * dt;
      const tex = Math.min(1, Math.abs(arr ? vel : vx) / 2600);
      vex += (260 * (tex - ex) - 20 * vex) * dt; ex += vex * dt;
      pinta();
      const quieto = !arr && Math.abs(tx - x) < .2 && Math.abs(vx) < 2 && Math.abs(tab - ab) < .002 && Math.abs(vab) < .01 && Math.abs(ex) < .002 && Math.abs(vex) < .01;
      if (quieto) { x = tx; ab = tab; ex = 0; vx = vab = vex = 0; pinta(); vivo = false; } else requestAnimationFrame(paso);
    };
    const mueve = () => { if (!mov) { x = tx; ab = tab; pinta(); return; } if (!vivo) { vivo = true; ult = performance.now(); requestAnimationFrame(paso); } };
    const fija = (i, salto) => {
      cortes = Math.max(1, Math.min(5, i)); tx = gaps[cortes];
      mango.setAttribute('aria-valuenow', cortes); mango.setAttribute('aria-valuetext', textos[cortes]);
      if (tocada && rPista) rPista.textContent = textos[cortes];
      if (salto) { x = tx; vx = 0; }
      mueve();
    };
    rayaMide = () => {
      A.style.transform = B.style.transform = 'none';
      const rr = raya.getBoundingClientRect(), r = document.createRange();
      W = raya.offsetWidth; fs = parseFloat(getComputedStyle(raya).fontSize) || 100;
      dx = rr.left - caja.getBoundingClientRect().left;
      for (let i = 1; i < 6; i++) {
        r.setStart(txt, i - 1); r.setEnd(txt, i); const a = r.getBoundingClientRect();
        r.setStart(txt, i); r.setEnd(txt, i + 1); const b = r.getBoundingClientRect();
        gaps[i] = (a.right + b.left) / 2 - rr.left;
      }
      fija(cortes, true); pinta();
    };
    rayaMide();
    if (mov) setTimeout(() => { tab = 1; vab = 1.2; mueve(); }, html.classList.contains('ya') ? 0 : 900);
    const cerca = v => { let b = 1; for (let i = 2; i < 6; i++) if (Math.abs(gaps[i] - v) < Math.abs(gaps[b] - v)) b = i; return b; };
    const xDe = e => Math.max(gaps[1] - fs * .25, Math.min(gaps[5] + fs * .25, e.clientX - raya.getBoundingClientRect().left));
    mango.addEventListener('pointerdown', e => {
      arr = true; tocada = true; tab = 1; vel = 0; px = e.clientX; pt = performance.now();
      mango.setPointerCapture(e.pointerId); html.classList.add('arrastra'); mueve();
    });
    mango.addEventListener('pointermove', e => {
      if (!arr) return;
      const t = performance.now(), nx = xDe(e), dt = Math.max(8, t - pt);
      vel = vel * .5 + ((e.clientX - px) / dt * 1000) * .5; px = e.clientX; pt = t;
      x = nx; tx = nx; vx = vel;
      const i = cerca(nx); if (i !== cortes) { cortes = i; if (rPista) rPista.textContent = textos[i]; }
      mueve();
    });
    const suelta = () => {
      if (!arr) return; arr = false; html.classList.remove('arrastra');
      vx = Math.max(-3000, Math.min(3000, vel)); fija(cerca(x + vx * .12));
    };
    mango.addEventListener('pointerup', suelta); mango.addEventListener('pointercancel', suelta);
    mango.addEventListener('keydown', e => {
      const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!k) return; e.preventDefault(); tocada = true; tab = 1; fija(cortes + k);
    });
  }

  /* ---------- scroll suave (Lenis) ---------- */
  let lenis = null;
  if (mov && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
      const el = $(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -64, duration: 1.4 });
    }));
  }

  /* ---------- revelado por palabras ---------- */
  if (mov) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-palabras]').forEach(el => {
      const words = el.textContent.trim().split(/\s+/);
      const txt = el.textContent.trim();
      el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span class="wi" style="--i:${Math.min(i, 24)}">${w}</span></span>`).join(' ') + `<span class="vh">${txt}</span>`;
      io.observe(el);
    });
    $$('[data-bloque]').forEach(el => io.observe(el));
  }

  /* ---------- oferta del día (cambia según el día) ---------- */
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const ofertas = [
    'Hoy cerramos. Escríbenos y el martes a las 9:30 te contestamos',
    'Hoy cerramos. Escríbenos y el martes a las 9:30 te contestamos',
    'Hoy, martes: corte y peinado por 45 €',
    'Hoy, miércoles: baño de color a 15 € con cualquier tinte',
    'Hoy, jueves: niños a 10 € por la tarde',
    'Hoy, viernes: lavar y peinar a 18 € antes de las 12',
    'Hoy, sábado: de 13 a 14, solo peinados',
  ];
  const hoy = new Date().getDay();
  const pista = $('[data-oferta]');
  if (pista) {
    const otros = [2, 3, 4, 5, 6].filter(d => d !== hoy).map(d => ofertas[d].replace('Hoy, ', 'El '));
    const ds = [hoy, ...[2, 3, 4, 5, 6].filter(d => d !== hoy)].map(d => d === hoy ? 'hoy' : dias[d].slice(0, 3));
    const linea = [ofertas[hoy], ...otros].map(t => t.replace(/^(Hoy, |El )\S+: /, ''));
    const tramo = (oculto) => linea.map((t, i) => `<span data-dia="${ds[i]}"${oculto ? ' aria-hidden="true"' : ''}>${t}</span>`).join('');
    pista.innerHTML = tramo(false) + tramo(true);
  }
  const fila = $$('[data-horario] tr').find(tr => tr.dataset.d.split(',').map(Number).includes(hoy));
  if (fila) fila.classList.add('hoy');

  /* ---------- índice de servicios: la foto cambia al pasar o tocar ---------- */
  const fotos = $$('[data-foto-img]');
  const botones = $$('.indice__lista button');
  const pon = b => {
    botones.forEach(x => x.setAttribute('aria-pressed', x === b));
    fotos.forEach(f => f.classList.toggle('es', f.dataset.fotoImg === b.dataset.foto));
  };
  botones.forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pon(b); });
    b.addEventListener('focus', () => pon(b));
    b.addEventListener('click', () => pon(b));
  });
  if (botones[0]) pon(botones[0]);

  /* ---------- reseñas una a una ---------- */
  const res = $$('.resena'); let r = 0;
  const n = $('[data-res-n]');
  $$('[data-res]').forEach(b => b.addEventListener('click', () => {
    res[r].classList.remove('es');
    r = (r + Number(b.dataset.res) + res.length) % res.length;
    res[r].classList.add('es'); n.textContent = `${r + 1} / ${res.length}`;
  }));

  /* ---------- la carta: lo que añades va a tu hora ---------- */
  const carta = {
    corte: ['un corte con lavado y peinado', 45, 38], hombre: ['un corte de hombre', 30, 19],
    rizos: ['un corte de rizos', 60, 45], ninos: ['un corte de niño', 20, 14],
    peinar: ['lavar y peinar', 35, 22], recogido: ['un recogido', 50, 45],
    flequillo: ['retocar el flequillo', 10, 5], raiz: ['tinte de raíz', 75, 39],
    tinte: ['tinte completo', 90, 52], mechas: ['mechas', 150, 85, 1],
    bano: ['un baño de color', 30, 22], canas: ['dejar crecer las canas', 120, 60, 1],
    hidra: ['un tratamiento hidratante', 20, 15],
  };
  const cortos = { ninos: 'Niños', recogido: 'Recogido', flequillo: 'Flequillo', bano: 'Baño', canas: 'Canas', hidra: 'Hidratante' };
  const pedido = new Set(['corte']);
  let tocado = false;
  let tonoSync = () => {};

  /* cifras que cuentan hasta su valor (una vez) */
  const cuenta = (el, fin, dec = 0, ms = 1100, pre = '', suf = '') => {
    if (!mov) { el.textContent = pre + fin.toFixed(dec).replace('.', ',') + suf; el.dataset.ahora = fin; return; }
    const ini = Number(el.dataset.ahora || 0), t0 = performance.now();
    const paso = t => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + (ini + (fin - ini) * e).toFixed(dec).replace('.', ',') + suf;
      if (k < 1) requestAnimationFrame(paso); else el.dataset.ahora = fin;
    };
    requestAnimationFrame(paso);
  };
  if (mov) {
    const ioC = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; ioC.unobserve(e.target);
      const v = Number(e.target.dataset.cuenta); cuenta(e.target, v, v % 1 ? 1 : 0, 1400);
    }), { threshold: .6 });
    $$('[data-cuenta]').forEach(el => { el.textContent = '0'; ioC.observe(el); });
  }

  /* ---------- abierto ahora, con el horario real ---------- */
  const horario = { 2: [570, 1200], 3: [570, 1200], 4: [570, 1200], 5: [570, 1200], 6: [540, 840] };
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const abierto = () => {
    const d = new Date(), dia = d.getDay(), min = d.getHours() * 60 + d.getMinutes(), h = horario[dia];
    let t;
    if (h && min >= h[0] && min < h[1]) t = `Abierto ahora: son las ${hm(min)} y cerramos a las ${hm(h[1])}`;
    else if (h && min < h[0]) t = `Cerrado ahora. Hoy subimos la persiana a las ${hm(h[0])}`;
    else {
      let k = 1; while (!horario[(dia + k) % 7]) k++;
      const sig = (dia + k) % 7;
      t = `Cerrado ahora. Subimos la persiana ${k === 1 ? 'mañana' : 'el ' + dias[sig]} a las ${hm(horario[sig][0])}`;
    }
    $$('[data-abierto]').forEach(el => { el.textContent = t; });
  };
  abierto(); setInterval(abierto, 30000);

  /* ---------- tu hora: el mensaje se escribe solo ---------- */
  const form = $('[data-libreta]');
  const pastilla = $('[data-pastilla]');
  let escribe = () => {};
  if (form) {
    const caja = $('[data-dias]', form), que = $('[data-que]', form);
    const abre = d => d.getDay() >= 2; // martes a sábado
    const d = new Date(); d.setHours(12); let k = 0;
    const lista = [];
    while (lista.length < 8 && k < 20) {
      const x = new Date(d); x.setDate(d.getDate() + k++);
      if (!abre(x)) continue;
      if (k === 1 && new Date().getHours() >= 18) continue;
      lista.push(x);
    }
    caja.innerHTML = lista.map((x, i) => {
      const esHoy = x.toDateString() === new Date().toDateString();
      const corto = esHoy ? 'hoy' : dias[x.getDay()].slice(0, 3);
      const txt = esHoy ? `hoy (${dias[x.getDay()]} ${x.getDate()})` : `el ${dias[x.getDay()]} ${x.getDate()}`;
      return `<label><input type="radio" name="dia" value="${txt}" ${i === 0 ? 'checked' : ''}><span>${corto}<b class="tab">${x.getDate()}</b></span></label>`;
    }).join('');
    const msg = $('[data-msg]', form), dur = $('[data-dur]', form), wa = $('[data-wa]', form);
    const y = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
    // casillas de la carta que no están entre las rápidas
    const sincroniza = () => {
      pedido.forEach(id => {
        if (!$(`input[name="que"][value="${id}"]`, que)) que.insertAdjacentHTML('beforeend', `<label class="nueva"><input type="checkbox" name="que" value="${id}"><span>${cortos[id] || carta[id][0]}</span></label>`);
      });
      $$('input[name="que"]', que).forEach(c => { c.checked = pedido.has(c.value); });
      $$('[data-anade]').forEach(b => {
        const on = pedido.has(b.dataset.anade);
        b.setAttribute('aria-pressed', on); b.innerHTML = `${on ? 'en tu hora' : (b.dataset.l || 'añadir')}<span class="vh"> ${b.dataset.n}</span>`;
      });
      tonoSync();
    };
    escribe = () => {
      sincroniza();
      const f = new FormData(form);
      const dia = f.get('dia'), franja = f.get('franja');
      const nombre = (f.get('nombre') || '').trim().replace(/[<>]/g, '');
      const ids = [...pedido], cosas = ids.map(id => carta[id][0]);
      const min = ids.reduce((a, id) => a + carta[id][1], 0), eur = ids.reduce((a, id) => a + carta[id][2], 0);
      const desde = ids.some(id => carta[id][3]);
      const hola = nombre ? `Hola, soy ${nombre}.` : 'Hola.';
      const para = cosas.length ? ` para ${y(cosas)}` : '';
      const texto = `${hola} Querría hora${para} ${dia}, ${franja}. ¿Qué hueco tenéis?`;
      msg.innerHTML = `${hola} Querría hora${cosas.length ? ' para ' + y(cosas.map(c => `<mark>${c}</mark>`)) : ''} <mark>${dia}</mark>, <mark>${franja}</mark>. ¿Qué hueco tenéis?`;
      const h = Math.floor(min / 60), m = min % 60;
      dur.textContent = min ? `Cuenta con ${h ? h + ' h' : ''}${h && m ? ' ' : ''}${m ? m + ' min' : ''} en la silla y ${desde ? 'desde ' : 'unos '}${eur} €, más o menos.` : 'Marca al menos una cosa y te decimos cuánto tiempo y cuánto cuesta.';
      wa.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
      if (pastilla) {
        $('[data-p-n]', pastilla).textContent = ids.length === 1 ? '1 servicio' : `${ids.length} servicios`;
        const e = $('[data-p-e]', pastilla);
        cuenta(e, eur, 0, 600, desde ? 'desde ' : '', ' €');
      }
    };
    form.addEventListener('change', e => {
      if (e.target.name === 'que') { e.target.checked ? pedido.add(e.target.value) : pedido.delete(e.target.value); tocado = true; }
      escribe(); ve();
    });
    form.addEventListener('input', e => { if (e.target.name === 'nombre') escribe(); });
    form.addEventListener('submit', e => e.preventDefault());
    $$('[data-anade]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.anade;
      pedido.has(id) ? pedido.delete(id) : pedido.add(id);
      tocado = true; escribe(); ve();
      if (pastilla && pedido.has(id) && mov) { pastilla.classList.remove('late'); void pastilla.offsetWidth; pastilla.classList.add('late'); }
    }));
    escribe();
  }
  // la pastilla solo aparece cuando has añadido algo y no estás ya en tu hora
  const zonaHora = $('#tu-hora'), zonaFin = $('.cierre');
  const ve = () => {
    if (!pastilla || !zonaHora) return;
    const r = zonaHora.getBoundingClientRect(), f = zonaFin.getBoundingClientRect();
    const fuera = r.top > innerHeight * .8 && f.top > innerHeight;
    const si = tocado && pedido.size > 0 && fuera;
    pastilla.classList.toggle('si', si);
    pastilla.setAttribute('aria-hidden', !si); pastilla.tabIndex = si ? 0 : -1;
  };

  /* ---------- portada en capas: nombre delante, foto detrás ---------- */
  const portada = $('.portada'), pfoto = $('.portada__foto img'), pnom = $('.nombre-caja');
  if (mov && portada && matchMedia('(pointer: fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, vivo = false;
    const anima = () => {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      pfoto.style.translate = `${(-cx * 14).toFixed(2)}px ${(-cy * 10).toFixed(2)}px`;
      pnom.style.translate = `${(cx * 10).toFixed(2)}px ${(cy * 6).toFixed(2)}px`;
      if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) requestAnimationFrame(anima); else vivo = false;
    };
    portada.addEventListener('pointermove', e => {
      tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
      if (!vivo) { vivo = true; requestAnimationFrame(anima); }
    });
  }

  /* ---------- el pico: la raya abre el local ---------- */
  const abreEl = $('[data-abre]');
  const abreSitio = () => {
    if (!mov || !abreEl) return;
    const r = abreEl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .45 - r.top) / Math.max(1, r.height - innerHeight * .55)));
    abreEl.style.setProperty('--a', (1 - Math.pow(1 - Math.min(1, p / .78), 2)).toFixed(4));
    abreEl.style.setProperty('--t', Math.max(0, Math.min(1, (p - .55) / .3)).toFixed(3));
  };

  /* ---------- estudio de color: carta de mechones, pincel y antes/después ---------- */
  const tono = $('[data-tono]');
  if (tono) {
    const TON = {
      natural: { num: '1', nom: 'Natural', que: 'El pelo de la foto, sin tocar: negro natural. Toca un mechón para verlo en otro tono.' },
      chocolate: { num: '4', nom: 'Chocolate', id: 'bano', srv: 'baño de color', que: 'Baño de color: oscurece un poco, da brillo y no aclara. Se va suavizando con los lavados.', min: 30, eur: 22 },
      caoba: { num: '4.5', nom: 'Caoba', id: 'bano', srv: 'baño de color', que: 'Baño de color con reflejo rojizo, que se ve sobre todo al sol. Dura unas seis semanas.', min: 30, eur: 22 },
      cobre: { num: '6.4', nom: 'Cobre', id: 'tinte', srv: 'tinte completo', que: 'Tinte completo: desde un castaño oscuro hay que aclarar dos tonos, con un baño no se llega.', min: 90, eur: 52 },
      miel: { num: '8.3', nom: 'Miel', id: 'mechas', srv: 'mechas', que: 'Mechas o balayage: de un nivel 1 a un 8 se llega aclarando por partes, sin quemar el pelo.', min: 150, eur: 85, desde: 1 },
    };
    const NOMBRE = { bano: 'un baño de color', tinte: 'tinte completo', mechas: 'mechas' };
    const bts = $$('[data-t]', tono), tims = $$('[data-tono-img]', tono), comp = $('[data-comp]', tono), cRaya = $('[data-comp-raya]', tono);
    const fNum = $('[data-f-num]', tono), fNom = $('[data-f-nom]', tono), fQue = $('[data-f-que]', tono), fDat = $('[data-f-datos]', tono);
    const tBt = $('[data-tono-anade]', tono), despues = $('[data-despues]', tono), alt = $('[data-tono-alt]', tono);
    const dura = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + r : ''}` : `${r} min`; };
    let actual = 'natural', usado = false;
    tonoSync = () => {
      const T = TON[actual];
      if (!T.id) { tBt.hidden = true; return; }
      const on = pedido.has(T.id); tBt.hidden = false;
      tBt.setAttribute('aria-pressed', on);
      tBt.textContent = on ? `${T.srv} ${T.nom.toLowerCase()} en tu hora` : `añadir a tu hora · ${T.desde ? 'desde ' : ''}${T.eur} €`;
    };
    const elige = (b, foco) => {
      const t = b.dataset.t, T = TON[t];
      bts.forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      if (foco) b.focus();
      fNum.textContent = T.num; fNom.textContent = T.nom; fQue.textContent = T.que;
      fDat.textContent = T.id ? `${T.srv[0].toUpperCase() + T.srv.slice(1)} · ${dura(T.min)} · ${T.desde ? 'desde ' : ''}${T.eur} €` : '';
      despues.textContent = t === 'natural' ? 'después' : `después · ${T.num} ${T.nom.toLowerCase()}`;
      alt.textContent = t === 'natural' ? 'La misma media melena, en su tono natural' : `A la derecha de la raya, la misma media melena en ${T.nom.toLowerCase()} ${T.num}`;
      if (actual !== t) {
        const ya = tims.find(i => i.classList.contains('es')), nueva = tims.find(i => i.dataset.tonoImg === t);
        tims.forEach(i => i.classList.remove('antes', 'pinta'));
        if (ya) { ya.classList.remove('es'); ya.classList.add('antes'); }
        nueva.classList.add('es'); if (mov) { void nueva.offsetWidth; nueva.classList.add('pinta'); }
        actual = t;
      }
      escribe(); tonoSync();
    };
    bts.forEach((b, i) => {
      b.addEventListener('click', () => { usado = true; elige(b); });
      b.addEventListener('keydown', e => {
        const k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
        if (k) { e.preventDefault(); usado = true; elige(bts[(i + k + bts.length) % bts.length], true); }
      });
    });
    tBt.addEventListener('click', () => {
      const T = TON[actual], id = T.id; if (!id) return;
      if (pedido.has(id)) pedido.delete(id);
      else {
        // solo al añadirlo, el servicio se apunta con el tono elegido
        pedido.add(id); carta[id][0] = `${NOMBRE[id]} ${T.nom.toLowerCase()}`;
        cortos[id] = `${id === 'bano' ? 'Baño' : id === 'tinte' ? 'Tinte' : 'Mechas'} ${T.nom.toLowerCase()}`;
        const chip = $(`input[name="que"][value="${id}"] + span`); if (chip) chip.textContent = cortos[id];
      }
      tocado = true; escribe(); ve(); tonoSync();
      if (pastilla && pedido.has(id) && mov) { pastilla.classList.remove('late'); void pastilla.offsetWidth; pastilla.classList.add('late'); }
    });
    // la primera vez que se ve, el pincel pinta el cobre de raíz a puntas
    const cobre = bts.find(b => b.dataset.t === 'cobre');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.disconnect(); if (!usado) setTimeout(() => { if (!usado) elige(cobre); }, mov ? 350 : 0);
      }), { threshold: .45 });
      io.observe(comp);
    } else elige(cobre);
    // antes / después: la raya se arrastra por toda la foto
    let cx = .42, cArr = false;
    const ponC = v => {
      cx = Math.max(.04, Math.min(.96, v)); comp.style.setProperty('--x', cx.toFixed(4));
      const p = Math.round(cx * 100); cRaya.setAttribute('aria-valuenow', p); cRaya.setAttribute('aria-valuetext', `${p} % antes`);
    };
    const deE = e => { const r = comp.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
    comp.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' && e.target !== cRaya && !cRaya.contains(e.target)) return;
      cArr = true; comp.setPointerCapture(e.pointerId); comp.classList.add('arrastra'); ponC(deE(e));
    });
    comp.addEventListener('pointermove', e => { if (cArr) ponC(deE(e)); });
    const sueltaC = () => { cArr = false; comp.classList.remove('arrastra'); };
    comp.addEventListener('pointerup', sueltaC); comp.addEventListener('pointercancel', sueltaC);
    cRaya.addEventListener('keydown', e => {
      const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (k) { e.preventDefault(); ponC(cx + k * .05); }
    });
  }

  /* ---------- cuarenta y cinco minutos en la silla (secuencia por scroll) ---------- */
  const silla = $('[data-silla]');
  const sImgs = silla ? $$('.silla__foto img', silla) : [], sPasos = silla ? $$('.silla__pasos li', silla) : [];
  const sMin = $('[data-min]'), sCorte = $('.silla__corte'), sRegla = $('.silla__regla');
  const MINS = [0, 5, 15, 30, 45];
  const cl = v => Math.max(0, Math.min(1, v)), suave = v => v * v * (3 - 2 * v);
  let sUlt = -1;
  const sillaMueve = () => {
    if (!mov || !silla) return;
    const r = silla.getBoundingClientRect();
    const p = cl(-r.top / Math.max(1, r.height - innerHeight)), f = cl(p * 1.06) * 4;
    let m = 0, act = 0, corte = -1;
    sImgs.forEach((im, i) => {
      const k = i ? suave(cl((f - (i - 1) - .28) / .56)) : 1;
      im.style.setProperty('--k', k.toFixed(4));
      im.style.setProperty('--z', (1.1 - .1 * cl((f - (i - 1) - .28) / 1.3)).toFixed(4));
      if (i) { m += (MINS[i] - MINS[i - 1]) * k; if (k > .5) act = i; if (k > 0 && k < 1) corte = k; }
    });
    sCorte.style.setProperty('--c', corte < 0 ? 0 : corte.toFixed(4));
    sCorte.style.setProperty('--co', corte < 0 ? 0 : 1);
    sMin.textContent = Math.round(m);
    sRegla.style.setProperty('--r', (m / 45).toFixed(4));
    if (act !== sUlt) { sPasos.forEach((li, i) => li.classList.toggle('es', i === act)); sUlt = act; }
  };

  /* ---------- reloj del día: los minutos corren con el scroll ---------- */
  const reloj = $('[data-reloj]'), cap = $('[data-cap-txt]');
  const secs = $$('[data-hora]');
  const aMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  let marcas = [];
  const mide = () => {
    marcas = secs.map(s => ({ y: s.getBoundingClientRect().top + scrollY, t: aMin(s.dataset.hora), c: s.dataset.cap, el: s }));
  };
  const persiana = $('.persiana');
  const navs = $$('.cab__nav a');
  let ultimo = '', ultCap = '';
  const marca = () => {
    const y = scrollY + innerHeight * .5;
    const fin = document.documentElement.scrollHeight - innerHeight;
    let i = 0; while (i < marcas.length - 1 && marcas[i + 1].y <= y) i++;
    let t;
    if (scrollY >= fin - 2) t = marcas[marcas.length - 1].t;
    else if (i < marcas.length - 1) {
      const a = marcas[i], b = marcas[i + 1];
      t = a.t + (b.t - a.t) * Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y)));
    } else t = marcas[i].t;
    t = Math.round(t);
    const txt = `${String(Math.floor(t / 60)).padStart(2, '0')}<span class="punto">:</span>${String(t % 60).padStart(2, '0')}`;
    if (txt !== ultimo) { reloj.innerHTML = txt; ultimo = txt; }
    // la luz del día: la sombra de las lamas gira con la hora (9:30 izquierda, 20:00 derecha)
    if (mov) {
      const sol = Math.max(0, Math.min(1, (t - 570) / 630)), hs = html.style;
      hs.setProperty('--lr', (-34 + 68 * sol).toFixed(2) + 'deg');
      hs.setProperty('--lx', ((sol - .5) * 44).toFixed(2) + 'vw');
      hs.setProperty('--lo', (.35 + .65 * Math.abs(sol - .5) * 2).toFixed(3));
      hs.setProperty('--tarde', (Math.max(0, sol - .5) * .2).toFixed(3));
    }
    // el menú marca la sección de la hora que marca el reloj
    const id = marcas[i].el.id;
    navs.forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (marcas[i].c !== ultCap) {
      ultCap = marcas[i].c;
      if (mov) { cap.style.opacity = 0; setTimeout(() => { cap.textContent = ultCap; cap.style.opacity = 1; }, 180); }
      else cap.textContent = ultCap;
    }
    // la persiana baja en el último tramo de la página
    if (mov && persiana) {
      const ini = persiana.getBoundingClientRect().top + scrollY - innerHeight * .55;
      const p = Math.max(0, Math.min(1, (scrollY - ini) / Math.max(1, fin - ini)));
      persiana.style.setProperty('--p', (.04 + .78 * p).toFixed(3));
      persiana.style.setProperty('--f', Math.max(0, (p - .55) / .4).toFixed(2));
    }
  };
  mide(); marca(); abreSitio(); sillaMueve(); ve();
  addEventListener('scroll', () => { marca(); abreSitio(); sillaMueve(); ve(); }, { passive: true });
  addEventListener('resize', () => { mide(); marca(); abreSitio(); sillaMueve(); });
  addEventListener('load', () => { mide(); marca(); });
})();
