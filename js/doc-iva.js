// Condición frente al IVA y documento, compartido por todos los formularios de cotización.
// Consumidor final pone DNI; el resto pone CUIT. Los dos datos son obligatorios: sin ellos las compañías no cotizan.
(function () {
  var solo = function (v) { return v.replace(/\D/g, ''); };
  function cuitOk(v) {
    var n = solo(v); if (n.length !== 11) return false;
    var p = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 10; i++) s += p[i] * n[i];
    var d = 11 - (s % 11); if (d === 11) d = 0;
    return d === +n[10];
  }
  var dniOk = function (v) { var n = solo(v); return (n.length === 7 || n.length === 8) && +n > 999999; };
  var esDni = function (f) { return f.elements.iva.value === 'Consumidor final'; };
  window.docIva = {
    tipo: function (f) { return esDni(f) ? 'DNI' : 'CUIT'; },
    ok: function (f) { var v = f.elements.cuit.value; return esDni(f) ? dniOk(v) : cuitOk(v); }
  };
  document.querySelectorAll('input[data-doc]').forEach(function (i) {
    var f = i.form, c = i.parentNode, lbl = c.querySelector('.doc-tipo'), msg = c.querySelector('.msg');
    // La persona escribe solo números: el CUIT queda sin guiones y al DNI le ponemos los puntos nosotros.
    function formato() {
      var antes = solo(i.value.slice(0, i.selectionStart)).length, n = solo(i.value).slice(0, esDni(f) ? 8 : 11);
      var v = esDni(f) ? n.replace(/\B(?=(\d{3})+$)/g, '.') : n;
      if (v === i.value) return;
      i.value = v;
      var pos = 0;
      while (antes > 0 && pos < v.length) if (v[pos++] !== '.') antes--;
      if (document.activeElement === i) i.setSelectionRange(pos, pos);
    }
    function pinta() {
      var dni = esDni(f);
      lbl.textContent = dni ? 'DNI' : 'CUIT';
      if (i.hasAttribute('data-et')) i.setAttribute('data-et', lbl.textContent);
      i.placeholder = dni ? '12.345.678' : '20123456786';
      msg.textContent = dni ? 'Revisá el DNI: son 7 u 8 números' : 'Ese CUIT no es válido: revisá los 11 números';
      c.classList.remove('error');
      formato();
    }
    i.addEventListener('input', function () { formato(); c.classList.remove('error'); });
    i.addEventListener('change', function () { c.classList.toggle('error', !!i.value && !docIva.ok(f)); });
    f.elements.iva.addEventListener('change', pinta);
    pinta();
  });
})();
