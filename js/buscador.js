// Desplegable con buscador: agregar data-buscar a un <select> y cargar este archivo.
// A medida que se escribe, la lista muestra las opciones que contienen esas letras seguidas (sin importar acentos),
// primero las que empiezan así. El <select> original sigue en el formulario y guarda el valor elegido.
(function () {
  var plano = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };

  document.querySelectorAll('select[data-buscar]').forEach(function (sel) {
    var caja = document.createElement('div'), txt = document.createElement('input'), lista = document.createElement('ul');
    var label = document.querySelector('label[for="' + sel.id + '"]');
    var activa = -1, items = [];
    caja.className = 'bus';
    txt.id = sel.id + '-txt'; txt.type = 'text'; txt.autocomplete = 'off'; txt.spellcheck = false;
    txt.setAttribute('role', 'combobox'); txt.setAttribute('aria-expanded', 'false');
    txt.setAttribute('aria-autocomplete', 'list'); txt.setAttribute('aria-controls', sel.id + '-lista');
    lista.id = sel.id + '-lista'; lista.setAttribute('role', 'listbox'); lista.hidden = true;
    if (label) { label.htmlFor = txt.id; lista.setAttribute('aria-label', label.textContent); }
    sel.hidden = true;
    sel.after(caja); caja.append(txt, lista);

    function reflejar() {
      var o = sel.selectedOptions[0];
      txt.disabled = sel.disabled;
      txt.value = sel.value ? o.textContent : '';
      txt.placeholder = sel.disabled && o ? o.textContent : 'Escribí o elegí';
    }
    function marcar(n) {
      activa = n;
      items.forEach(function (li, i) { li.setAttribute('aria-selected', String(i === n)); });
      if (items[n]) { txt.setAttribute('aria-activedescendant', items[n].id); items[n].scrollIntoView({ block: 'nearest' }); }
      else txt.removeAttribute('aria-activedescendant');
    }
    function cerrar() { lista.hidden = true; txt.setAttribute('aria-expanded', 'false'); marcar(-1); }
    function abrir(busca) {
      var q = plano(busca), empiezan = [], contienen = [], fijas = [];
      Array.prototype.forEach.call(sel.options, function (o) {
        if (!o.value) return;
        var p = plano(o.textContent).indexOf(q);
        // data-fija: opción que se ofrece siempre, al final ("Otra").
        if ('fija' in o.dataset) fijas.push(o); else if (p === 0) empiezan.push(o); else if (p > 0) contienen.push(o);
      });
      items = empiezan.concat(contienen, fijas).map(function (o, i) {
        var li = document.createElement('li');
        li.id = lista.id + '-' + i; li.setAttribute('role', 'option'); li.textContent = o.textContent; li.dataset.valor = o.value;
        return li;
      });
      lista.replaceChildren.apply(lista, items);
      lista.hidden = false; lista.scrollTop = 0; txt.setAttribute('aria-expanded', 'true');
      marcar(q && empiezan.length + contienen.length ? 0 : -1);
    }
    function elegir(valor) {
      var cambio = sel.value !== valor;
      sel.value = valor; reflejar(); cerrar();
      if (cambio) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }

    txt.addEventListener('focus', function () { txt.select(); abrir(''); });
    txt.addEventListener('click', function () { if (lista.hidden) abrir(''); });
    txt.addEventListener('input', function (e) {
      e.stopPropagation();
      var escrito = txt.value;
      // Mientras escribe todavía no hay nada elegido.
      if (sel.value) { sel.value = ''; sel.dispatchEvent(new Event('change', { bubbles: true })); txt.value = escrito; }
      abrir(escrito);
    });
    txt.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lista.hidden) return abrir('');
        var n = activa + (e.key === 'ArrowDown' ? 1 : -1);
        marcar(Math.max(0, Math.min(items.length - 1, n)));
      } else if (e.key === 'Enter' && !lista.hidden) {
        e.preventDefault();
        if (items[activa]) elegir(items[activa].dataset.valor);
      } else if (e.key === 'Tab' && !lista.hidden && items[activa]) elegir(items[activa].dataset.valor);
      else if (e.key === 'Escape') cerrar();
    });
    lista.addEventListener('mousedown', function (e) { e.preventDefault(); });
    lista.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) elegir(li.dataset.valor); });
    txt.addEventListener('blur', function () {
      if (!sel.value && txt.value) {
        var igual = Array.prototype.filter.call(sel.options, function (o) { return o.value && plano(o.textContent) === plano(txt.value); });
        if (igual.length) return elegir(igual[0].value);
      }
      cerrar();
    });
    // Si otro script cambia las opciones o habilita el campo, el texto se actualiza solo.
    new MutationObserver(reflejar).observe(sel, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    reflejar();
  });
})();
