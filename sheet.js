(function () {
  var PF = {
    Conservador: { p: [0.75, 0.10, 0.15], cost: 0.000465 },
    Moderado:    { p: [0.60, 0.25, 0.15], cost: 0.000645 },
    Agresivo:    { p: [0.50, 0.40, 0.10], cost: 0.00081 }
  };
  var AREAS = [['Base', 'VOO'], ['Motor de Crecimiento', 'QQQM'], ['Ingreso y Estabilidad', 'SCHD']];
  var YIELD = [0.0106, 0.0051, 0.0298];
  var profile = 'Moderado', wh = 0.30;
  function $(id) { return document.getElementById(id); }
  function money(n) { n = Math.round(n); var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '-$' : '$') + s; }
  function fv(r, years, pmt, pv) {
    var i = Math.pow(1 + r, 1 / 12) - 1, N = 12 * years;
    if (i === 0) return pv + pmt * N;
    var g = Math.pow(1 + i, N);
    return pv * g + pmt * (g - 1) / i;
  }
  function num(id, lo, hi, dflt) {
    var v = parseFloat($(id).value);
    if (isNaN(v)) v = dflt;
    return Math.min(hi, Math.max(lo, v));
  }
  function render() {
    var cap = num('i-cap', 0, 1e9, 0), ap = num('i-ap', 0, 1e9, 0);
    var yr = Math.round(num('i-yr', 1, 40, 20)), r = num('i-rt', 0, 30, 7) / 100;
    var P = PF[profile], rows = '', i;
    for (i = 0; i < 3; i++) {
      rows += '<tr><td><span class="ar"></span><b>' + AREAS[i][1] + '</b><small>' + AREAS[i][0] + '</small></td><td>' +
        Math.round(P.p[i] * 100) + '%</td><td>' + money(ap * P.p[i]) + '</td><td>' + money(cap * P.p[i]) + '</td></tr>';
    }
    $('alloc').innerHTML = rows;
    $('t-pct').textContent = '100%'; $('t-m').textContent = money(ap); $('t-i').textContent = money(cap);
    var aport = cap + ap * 12 * yr;
    $('o-ap').textContent = money(aport);
    $('o-cost').textContent = 'Costo anual ponderado de tu perfil: ' + (P.cost * 100).toFixed(2) + '%. La proyección está en la pestaña Futuro.';
    var rs = [r - 0.03, r, r + 0.03], drag = 0;
    for (i = 0; i < 3; i++) drag += P.p[i] * YIELD[i] * wh;
    $('p-yr').textContent = yr; $('p-yr2').textContent = yr;
    for (i = 0; i < 3; i++) { $('p-r' + (i + 1)).textContent = (rs[i] * 100).toFixed(1) + '%'; $('p-v' + (i + 1)).textContent = money(fv(rs[i] - P.cost - drag, yr, ap, cap)); }
  }
  var inputs = document.querySelectorAll('#sheet input');
  for (var k = 0; k < inputs.length; k++) inputs[k].addEventListener('input', render);
  var chips = document.querySelectorAll('#chips button');
  for (k = 0; k < chips.length; k++) chips[k].addEventListener('click', function () {
    profile = this.getAttribute('data-pf');
    for (var j = 0; j < chips.length; j++) chips[j].className = chips[j] === this ? 'on' : '';
    render();
  });
  var whs = document.querySelectorAll('#wh button');
  for (k = 0; k < whs.length; k++) whs[k].addEventListener('click', function () {
    wh = +this.getAttribute('data-wh') / 100;
    for (var j = 0; j < whs.length; j++) whs[j].className = whs[j] === this ? 'on' : '';
    render();
  });
  var tabs = document.querySelectorAll('.tabs button'), panes = document.querySelectorAll('#sheet .sh-b');
  for (k = 0; k < tabs.length; k++) tabs[k].addEventListener('click', function () {
    var t = this.getAttribute('data-t');
    for (var j = 0; j < tabs.length; j++) tabs[j].className = tabs[j] === this ? 'on' : '';
    for (j = 0; j < panes.length; j++) panes[j].hidden = panes[j].getAttribute('data-p') !== t;
  });
  render();
})();
