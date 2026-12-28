// Cotizador con precio al instante: muestra el costo recién cuando la persona completa sus datos.
//
// PARA ACTUALIZAR PRECIOS: premio anual = fijo + porMillon × millones de suma asegurada.
// Con dos premios de Federación Patronal (por ejemplo, 12 y 20 millones):
//   porMillon = (premio20 − premio12) / 8      fijo = premio12 − 12 × porMillon
// Actualizar también el mes que figura al lado del precio, en el HTML.
//
// PARA SUMAR OTRA ACTIVIDAD: agregar su tarifa acá abajo y copiar el <form class="ct"> en su página,
// cambiando data-actividad, "origen", "riesgo" y los límites de cz-suma. Cargar también buscador.js y cotizador.css. El resto no se toca.
//
// Con los datos completos, la consulta sale por mail (/api/consulta).
(function () {
  var TARIFAS = {
    // Base: consumidor final, Santa Fe, 12 cuotas con tarjeta, diciembre de 2026.
    // Comprobado con FP: accidentes en 12, 18, 20 y 90 millones; RC en 12, 18, 20 y 30.
    // RC en 90: FP dio ~226.714 (con un módulo) contra 232.627 de la cuenta. Ale decidió mostrar el de la cuenta (28/12/2026).
    acompanantes: {
      rc: { fijo: 20863.75, porMillon: 2352.92 },
      ap: { fijo: 19039.06, porMillon: 6339.18 }
    }
  };
  var SEGUROS = {
    dos: { usa: ['rc', 'ap'], texto: 'responsabilidad civil y accidentes personales prestacional' },
    rc: { usa: ['rc'], texto: 'solo responsabilidad civil' },
    ap: { usa: ['ap'], texto: 'solo accidentes personales prestacional' }
  };

  var WA = '5491157694024';
  var cz = document.querySelector('form.ct');
  var TARIFA = cz && TARIFAS[cz.dataset.actividad];
  if (!TARIFA) return;
  var suma = cz.querySelector('[name=cz-suma]');
  var rapidas = cz.querySelectorAll('[data-suma]');
  var pasos = cz.querySelectorAll('[data-paso]');
  var paso1 = cz.querySelector('.ct-datos');
  var paso2 = cz.querySelector('.ct-precio');
  var aviso = cz.querySelector('.ct-aviso');
  var prov = cz.elements.provincia;
  var loc = cz.elements.localidad;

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
    poner('.ct-suma-valor', '$\u00a0' + r.millones + ' millones');
    suma.setAttribute('aria-valuetext', r.millones + ' millones de pesos');
    poner('.ct-mes', pesos(r.mes));
    poner('.ct-anio', pesos(r.anio) + ' por año');
    var detalle = cz.querySelector('.ct-detalle');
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

  // Localidades de la provincia elegida (fuente: Georef, datos.gob.ar).
  var localidades;
  function opcion(texto, valor) { var o = document.createElement('option'); o.textContent = texto; o.value = valor; return o; }
  function cargarLocalidades() {
    var elegida = prov.value;
    loc.disabled = true;
    loc.replaceChildren(opcion(elegida ? 'Cargando…' : 'Primero elegí la provincia', ''));
    if (!elegida) return;
    localidades = localidades || fetch('/js/localidades.json?v=20261228').then(function (r) { if (!r.ok) throw r; return r.json(); });
    localidades.catch(function () { localidades = null; return {}; }).then(function (todas) {
      if (prov.value !== elegida) return;
      loc.replaceChildren(opcion('Elegí', ''));
      (todas[elegida] || []).forEach(function (n) { loc.append(opcion(n, n)); });
      var otra = opcion('Otra (no está en la lista)', 'Otra');
      otra.dataset.fija = '';
      loc.append(otra);
      loc.disabled = false;
    });
  }
  prov.addEventListener('change', cargarLocalidades);
  if (prov.value) cargarLocalidades();

  function mal(i) {
    var v = i.value.trim();
    if (!v) return true;
    if (i.name === 'telefono') return v.replace(/\D/g, '').length < 10;
    if (i.name === 'mail') return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (i.name === 'cuit') return !docIva.ok(cz);
    return false;
  }

  function eleccion() {
    var r = calcular();
    return SEGUROS[r.clave].texto + ', suma de $ ' + r.millones + ' millones (costo orientativo: ' + pesos(r.mes).replace('\u00a0', ' ') + ' por mes)';
  }

  function enviar(comentario) {
    var fd = new FormData(cz);
    fd.append('nombre', cz.elements['cz-nombre'].value.trim() + ' ' + cz.elements['cz-apellido'].value.trim());
    fd.append('doc_tipo', docIva.tipo(cz));
    fd.append('comentario', comentario);
    fd.append('pagina', location.href.split('#')[0]);
    // Si el mail no sale, la persona igual ve el precio y puede seguir por WhatsApp con todos sus datos.
    fetch('/api/consulta', { method: 'POST', body: fd, keepalive: true }).catch(function () {});
  }

  // Paso 1: sin todos los datos no se sigue. Paso 2: precio, seguro y suma.
  var avisado = false;
  function verPaso(n) {
    paso1.hidden = n !== 1;
    paso2.hidden = n !== 2;
    var destino = n === 1 ? paso1 : paso2;
    destino.focus({ preventScroll: true });
    if (cz.getBoundingClientRect().top < 80 || n === 2) cz.scrollIntoView({ block: 'start' });
  }
  function visible(i) { return document.getElementById(i.id + '-txt') || i; }

  cz.addEventListener('submit', function (e) {
    e.preventDefault();
    if (paso1.hidden) return;
    var faltan = [];
    cz.querySelectorAll('[required]').forEach(function (i) {
      var m = mal(i);
      i.closest('.fg-campo').classList.toggle('error', m);
      if (m) faltan.push(i);
    });
    aviso.hidden = !faltan.length;
    if (faltan.length) { visible(faltan[0].disabled ? prov : faltan[0]).focus(); return; }
    poner('.ct-quien', cz.elements['cz-nombre'].value.trim() + ', ' + (loc.value === 'Otra' ? '' : loc.value + ', ') + prov.value);
    verPaso(2);
    if (avisado) return;
    avisado = true;
    enviar('COMPLETÓ SUS DATOS en el cotizador y pasó a ver los precios. Si elige un seguro, llega otro mail que dice QUIERE CONTRATAR.');
    if (window.gtag) gtag('event', 'generate_lead', { form: 'cotizador', origen: location.pathname });
    if (window.fbq) fbq('track', 'Lead');
  });
  cz.querySelector('.ct-volver').addEventListener('click', function () { verPaso(1); });
  cz.querySelectorAll('.fg-campo input, .fg-campo select').forEach(function (i) {
    i.addEventListener('input', function () {
      i.closest('.fg-campo').classList.remove('error');
      if (!cz.querySelector('.fg-campo.error')) aviso.hidden = true;
    });
  });

  // "Quiero contratarlo": avisa por mail y abre WhatsApp con la elección y los datos ya escritos.
  cz.querySelector('.ct-quiero').addEventListener('click', function () {
    var d = cz.elements;
    this.href = 'https://api.whatsapp.com/send?phone=' + WA + '&text=' + encodeURIComponent(
      'Hola, coticé en la web y quiero contratar: ' + eleccion() + '.' +
      '\nNombre: ' + d['cz-nombre'].value.trim() + ' ' + d['cz-apellido'].value.trim() +
      '\n' + docIva.tipo(cz) + ': ' + d.cuit.value.trim() + '\nCondición frente al IVA: ' + d.iva.value +
      '\nLocalidad: ' + loc.value + ', ' + prov.value + '\nMail: ' + d.mail.value.trim());
    enviar('QUIERE CONTRATAR: ' + eleccion() + '.');
    if (window.gtag) gtag('event', 'elegir_opcion', { opcion: eleccion(), pagina: location.pathname });
  });

  mostrar();
})();
