// Calculador "¿Qué suma te exigen?" de la página de RC de obras en CABA.
// Lee los montos de la tabla "Montos mínimos vigentes": al actualizar la tabla, se actualiza solo.
(function () {
  var caja = document.getElementById('suma-obra');
  var titulo = document.getElementById('montos');
  if (!caja || !titulo) return;
  var tabla = titulo.nextElementSibling;
  while (tabla && !tabla.querySelector('tbody')) tabla = tabla.nextElementSibling;
  if (!tabla) return;
  var filas = [].map.call(tabla.querySelectorAll('tbody tr'), function (tr) {
    var c = tr.children;
    return { tipo: c[0].textContent.trim(), sup: c[1].textContent.trim(), suma: c[3].textContent.trim() };
  });
  var demolicion = filas.filter(function (f) { return f.tipo === 'Demolición'; })[0];
  var obras = filas.filter(function (f) { return f !== demolicion; });
  var tipo = caja.querySelector('#so-tipo'), sup = caja.querySelector('#so-sup');
  var campoSup = sup.closest('.fg-campo'), res = caja.querySelector('.so-res');
  var monto = caja.querySelector('.so-monto'), wa = caja.querySelector('.so-wa');
  if (!demolicion || !obras.length) return;
  obras.forEach(function (f, i) { sup.add(new Option(f.sup, i)); });
  var ahorro = caja.querySelector('.so-ahorro');
  function pesos(f) { return +f.suma.replace(/\D/g, ''); }
  function calcular() {
    var esDemo = tipo.value === 'Demolición', ambas = tipo.value === 'Demolición y construcción';
    ahorro.hidden = !ambas;
    campoSup.hidden = esDemo;
    var f = esDemo ? demolicion : (sup.value === '' ? null : obras[+sup.value]);
    res.hidden = !(tipo.value && f);
    if (res.hidden) return;
    // Demolición y construcción juntas: vale el mínimo más alto de las dos etapas.
    var suma = ambas && pesos(demolicion) > pesos(f) ? demolicion.suma : f.suma;
    monto.textContent = suma;
    var txt = 'Hola, necesito cotizar la RC de una obra en CABA (vengo de la web).\nTrabajo: ' + tipo.value +
      (esDemo ? '' : '\nSuperficie: ' + f.sup) + '\nSuma mínima: ' + suma + '\nDirección y plazo de la obra: \nMi nombre es: ';
    wa.href = 'https://api.whatsapp.com/send?phone=5491157694024&text=' + encodeURIComponent(txt);
  }
  tipo.addEventListener('change', calcular);
  sup.addEventListener('change', calcular);
  caja.hidden = false;
  calcular();
})();
