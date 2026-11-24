/* Test de perfil (5 preguntas). Sin datos externos ni cifras de mercado.
   Reparto por perfil: mantener igual que sheet.js y que la hoja «Perfiles» del Excel. */
(function () {
  var PF = {
    Conservador: { p: [75, 10, 15], years: 5,
      b: [['Qué busca', 'Crecer con el mercado grande de EE. UU. y apoyarte poco en tecnología.'],
          ['Qué caídas tolera', 'Puedes ver el portafolio bajar, pero prefieres que el golpe sea menor que con los otros dos perfiles.'],
          ['Cuánto tiempo no lo necesitas', 'Al menos 5 años.'],
          ['Cómo se compone', 'Casi todo en VOO, con una parte pequeña en QQQM y otra en SCHD, que aporta dividendos y suele caer menos.']] },
    Moderado: { p: [60, 25, 15], years: 7,
      b: [['Qué busca', 'Crecimiento sólido con una dosis moderada de tecnología.'],
          ['Qué caídas tolera', 'Aguantas caídas fuertes sin vender, porque entiendes que son parte del camino.'],
          ['Cuánto tiempo no lo necesitas', 'Al menos 7 años.'],
          ['Cómo se compone', 'VOO como base, un cuarto en QQQM para más crecimiento, y SCHD para amortiguar.']] },
    Agresivo: { p: [50, 40, 10], years: 10,
      b: [['Qué busca', 'El mayor potencial de crecimiento, aceptando más movimiento.'],
          ['Qué caídas tolera', 'Puedes ver una caída profunda y seguir aportando, sin necesitar ese dinero.'],
          ['Cuánto tiempo no lo necesitas', 'Al menos 10 años.'],
          ['Cómo se compone', 'VOO sigue siendo la base, pero QQQM pesa 40%, por encima de lo habitual en un portafolio modelo.']] }
  };
  var Q = [
    { q: '¿Cuándo vas a necesitar este dinero?',
      o: [['Antes de 5 años', 'gate'], ['Entre 5 y 10 años', 2], ['Más de 10 años', 3]] },
    { q: 'Tu portafolio cae 20% en tres meses. ¿Qué haces?',
      o: [['Vendo una parte', 1], ['Espero sin tocar nada', 2], ['Aporto más', 3]] },
    { q: 'Si perdieras tu ingreso principal durante un año, ¿tendrías que tocar esta inversión?',
      o: [['Sí', 1], ['Quizá una parte', 2], ['No, tengo otro respaldo', 3]] },
    { q: '¿Cuánta experiencia tienes invirtiendo?',
      o: [['Ninguna', 1], ['Menos de 3 años', 2], ['Más de 3 años y viví una caída', 3]] },
    { q: '¿Qué te importa más?',
      o: [['Dormir tranquilo', 1], ['Equilibrio', 2], ['Máximo crecimiento', 3]] }
  ];

  var landing = !!document.getElementById('chips');
  var root, panel, last, step, answers;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function build() {
    root = el('div', 'tm'); root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Test de perfil de inversión');
    panel = el('div', 'tm-p');
    root.appendChild(panel);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.body.appendChild(root);
    document.addEventListener('keydown', function (e) {
      if (root.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = panel.querySelectorAll('button:not([disabled])');
        if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
      }
    });
  }
  function open(from) {
    if (!root) build();
    last = from || document.activeElement;
    step = 0; answers = [];
    root.hidden = false;
    document.body.style.overflow = 'hidden';
    renderQ();
  }
  function close() {
    root.hidden = true;
    document.body.style.overflow = '';
    if (last && last.focus) last.focus();
  }
  function head(title) {
    var h = el('div', 'tm-h');
    h.appendChild(el('span', 'tm-t', title));
    var x = el('button', 'tm-x', '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Cerrar');
    x.addEventListener('click', close);
    h.appendChild(x);
    return h;
  }
  function renderQ() {
    var d = Q[step];
    panel.innerHTML = '';
    panel.appendChild(head('Pregunta ' + (step + 1) + ' de ' + Q.length));
    var bar = el('div', 'tm-bar'), fill = el('i');
    fill.style.width = (step / Q.length * 100) + '%'; bar.appendChild(fill);
    panel.appendChild(bar);
    var h = el('h2', 'tm-q', d.q); h.tabIndex = -1; panel.appendChild(h);
    var list = el('div', 'tm-o');
    d.o.forEach(function (opt, idx) {
      var b = el('button', '', opt[0]); b.type = 'button';
      if (answers[step] === idx) b.className = 'on';
      b.addEventListener('click', function () { answers[step] = idx; next(); });
      list.appendChild(b);
    });
    panel.appendChild(list);
    if (step > 0) {
      var back = el('button', 'tm-back', '← Atrás'); back.type = 'button';
      back.addEventListener('click', function () { step--; renderQ(); });
      panel.appendChild(back);
    }
    h.focus();
  }
  function next() {
    if (step === 0 && Q[0].o[answers[0]][1] === 'gate') { renderStable(); return; }
    if (step < Q.length - 1) { step++; renderQ(); } else { renderResult(); }
  }
  function renderStable() {
    panel.innerHTML = '';
    panel.appendChild(head('Tu resultado'));
    var h = el('h2', 'tm-q', 'Este dinero no va en bolsa.'); h.tabIndex = -1; panel.appendChild(h);
    panel.appendChild(el('p', 'tm-n', 'Si vas a necesitarlo en menos de 5 años, ponlo en algo estable, como un depósito a plazo. La bolsa puede estar abajo justo cuando necesites retirar.'));
    panel.appendChild(el('p', 'tm-n', 'Cuando tengas dinero que puedas dejar quieto 5 años o más, vuelve a hacer el test.'));
    var again = el('button', 'tm-cta', 'Hacer el test otra vez'); again.type = 'button';
    again.addEventListener('click', function () { step = 0; answers = []; renderQ(); });
    panel.appendChild(again);
    var c = el('button', 'tm-back', 'Cerrar'); c.type = 'button'; c.addEventListener('click', close);
    panel.appendChild(c);
    h.focus();
  }
  function compute() {
    var total = 0, i;
    for (i = 0; i < Q.length; i++) total += Q[i].o[answers[i]][1];
    var name = total <= 8 ? 'Conservador' : (total <= 11 ? 'Moderado' : 'Agresivo');
    var capped = false;
    if (answers[1] === 0 && name !== 'Conservador') { name = 'Conservador'; capped = true; }
    return { name: name, total: total, capped: capped };
  }
  function renderResult() {
    var r = compute(), P = PF[r.name];
    window.perfilTest = r.name;
    try { sessionStorage.setItem('perfilTest', r.name); } catch (e) { }
    panel.innerHTML = '';
    panel.appendChild(head('Tu resultado'));
    panel.appendChild(el('div', 'tm-k', 'Tus respuestas se parecen más al perfil'));
    var h = el('h2', 'tm-q tm-big', r.name); h.tabIndex = -1; panel.appendChild(h);
    panel.appendChild(el('div', 'tm-split', 'VOO ' + P.p[0] + '% · QQQM ' + P.p[1] + '% · SCHD ' + P.p[2] + '%'));
    if (r.capped) panel.appendChild(el('p', 'tm-n', 'Como venderías en una caída fuerte, te muestro el perfil con menos movimiento.'));
    var dl = el('dl', 'tm-b');
    P.b.forEach(function (x) { dl.appendChild(el('dt', '', x[0])); dl.appendChild(el('dd', '', x[1])); });
    panel.appendChild(dl);
    panel.appendChild(el('p', 'tm-f', 'Es una guía educativa, no una recomendación personalizada. Los tres perfiles invierten solo en acciones: ninguno protege contra las caídas del mercado.'));
    var cta;
    if (landing) {
      cta = el('button', 'tm-cta', 'Recibe la plantilla con este perfil'); cta.type = 'button';
      cta.addEventListener('click', function () {
        var chip = document.querySelector('#chips button[data-pf="' + r.name + '"]');
        if (chip) chip.click();
        close();
        var em = document.getElementById('email-hero');
        if (em) { em.scrollIntoView({ behavior: 'smooth', block: 'center' }); em.focus({ preventScroll: true }); }
      });
    } else {
      panel.appendChild(el('p', 'tm-n', 'Al abrir la plantilla, elige «' + r.name + '» en la celda Perfil de la hoja Mi Plan.'));
      cta = el('button', 'tm-cta', 'Listo'); cta.type = 'button'; cta.addEventListener('click', close);
    }
    panel.appendChild(cta);
    var again = el('button', 'tm-back', 'Repetir el test'); again.type = 'button';
    again.addEventListener('click', function () { step = 0; answers = []; renderQ(); });
    panel.appendChild(again);
    h.focus();
  }

  var triggers = document.querySelectorAll('[data-test-open]');
  Array.prototype.forEach.call(triggers, function (t) {
    t.addEventListener('click', function (e) { e.preventDefault(); open(t); });
  });
})();
