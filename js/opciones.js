// Tabla de opciones: "Quiero esta" lleva al formulario de cotización con la opción ya escrita en el comentario.
(function () {
  var com = document.querySelector('form.fg-form [name=comentario]');
  if (!com) return;
  var previa = '';
  document.querySelectorAll('[data-opcion]').forEach(function (b) {
    b.addEventListener('click', function () {
      var linea = 'Quiero la ' + b.dataset.opcion + '.';
      // Si cambia de opción, se reemplaza la línea anterior y se conserva lo que la persona haya escrito.
      com.value = previa && com.value.indexOf(previa) > -1 ? com.value.replace(previa, linea) : linea + (com.value ? '\n' + com.value : '');
      previa = linea;
      if (window.gtag) gtag('event', 'elegir_opcion', { opcion: b.dataset.opcion, pagina: location.pathname });
    });
  });
})();
