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
    function pinta() {
      var dni = esDni(f);
      lbl.textContent = dni ? 'DNI' : 'CUIT';
      if (i.hasAttribute('data-et')) i.setAttribute('data-et', lbl.textContent);
      i.placeholder = dni ? '12345678' : '20-12345678-6';
      msg.textContent = dni ? 'Revisá el DNI (7 u 8 números)' : 'Revisá el CUIT (11 números)';
      c.classList.remove('error');
    }
    f.elements.iva.addEventListener('change', pinta);
    pinta();
  });
})();
