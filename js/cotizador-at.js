// Cotizador de acompañantes terapéuticos y maestros integradores.
// PARA ACTUALIZAR PRECIOS: premio anual = fijo + porMillon × millones de suma asegurada.
// Con dos premios de Federación Patronal (por ejemplo, 12 y 20 millones):
//   porMillon = (premio20 − premio12) / 8      fijo = premio12 − 12 × porMillon
// Base: consumidor final, Santa Fe, 12 cuotas con tarjeta, diciembre de 2026.
// La recta está comprobada con FP: accidentes en 12, 18, 20 y 90 millones; RC en 12, 18, 20 y 30.
// RC en 90: FP dio ~226.714 (con un módulo) contra 232.627 de la cuenta. Ale decidió mostrar el de la cuenta (28/12/2026).
// Al cambiarlos, actualizar también el mes en .cz-pie y los importes iniciales del HTML.
(function () {
  var TARIFA = {
    rc: { fijo: 20863.75, porMillon: 2352.92 },
    ap: { fijo: 19039.06, porMillon: 6339.18 }
  };
  var SEGUROS = {
    dos: { usa: ['rc', 'ap'], texto: 'responsabilidad civil y accidentes personales prestacional' },
    rc: { usa: ['rc'], texto: 'solo responsabilidad civil' },
    ap: { usa: ['ap'], texto: 'solo accidentes personales prestacional' }
  };

  var cz = document.querySelector('.cz');
  if (!cz) return;
  var suma = cz.querySelector('[name=cz-suma]');
  var rapidas = cz.querySelectorAll('[data-suma]');
  var pasos = cz.querySelectorAll('[data-paso]');
  var com = document.querySelector('form.fg-form [name=comentario]');
  var previa = '';

  function pesos(n) { return '$\u00a0' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'); }
  function anual(cual, millones) { return TARIFA[cual].fijo + TARIFA[cual].porMillon * millones; }
  function poner(clase, texto) { cz.querySelector(clase).textContent = texto; }

  function calcular() {
    var clave = cz.querySelector('[name=cz-seguro]:checked').value;
    var millones = Number(suma.value);
    var usa = SEGUROS[clave].usa;
    var cuota = {};
    // Son dos pólizas: la cuota de "los dos" es la suma de las dos cuotas.
    usa.forEach(function (c) { cuota[c] = Math.round(anual(c, millones) / 12); });
    var mes = usa.reduce(function (t, c) { return t + cuota[c]; }, 0);
    var anio = usa.reduce(function (t, c) { return t + anual(c, millones); }, 0);
    return { clave: clave, millones: millones, cuota: cuota, mes: mes, anio: anio };
  }

  function mostrar() {
    var r = calcular();
    poner('.cz-suma-valor', '$\u00a0' + r.millones + ' millones');
    suma.setAttribute('aria-valuetext', r.millones + ' millones de pesos');
    poner('.cz-mes', pesos(r.mes));
    poner('.cz-anio', pesos(r.anio) + ' por año');
    var detalle = cz.querySelector('.cz-detalle');
    detalle.hidden = r.clave !== 'dos';
    if (r.clave === 'dos') detalle.textContent = 'Responsabilidad civil ' + pesos(r.cuota.rc) + ' + accidentes ' + pesos(r.cuota.ap);
    rapidas.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.suma) === r.millones)); });
    pasos.forEach(function (b) { b.disabled = suma.value === (b.dataset.paso < 0 ? suma.min : suma.max); });
  }

  cz.addEventListener('input', mostrar);
  rapidas.forEach(function (b) {
    b.addEventListener('click', function () { suma.value = b.dataset.suma; mostrar(); });
  });

  pasos.forEach(function (b) {
    b.addEventListener('click', function () { suma.value = Number(suma.value) + Number(b.dataset.paso); mostrar(); });
  });

  // El botón lleva al formulario con la elección ya escrita en el comentario.
  cz.querySelector('.cz-ir').addEventListener('click', function () {
    var r = calcular();
    var linea = 'Quiero ' + SEGUROS[r.clave].texto + ', suma de $ ' + r.millones + ' millones (precio orientativo: ' + pesos(r.mes).replace('\u00a0', ' ') + ' por mes).';
    if (com) {
      // Si cambia de opción, se reemplaza la línea anterior y se conserva lo que la persona haya escrito.
      com.value = previa && com.value.indexOf(previa) > -1 ? com.value.replace(previa, linea) : linea + (com.value ? '\n' + com.value : '');
      previa = linea;
    }
    if (window.gtag) gtag('event', 'elegir_opcion', { opcion: SEGUROS[r.clave].texto, suma_millones: r.millones, pagina: location.pathname });
  });

  mostrar();
})();
