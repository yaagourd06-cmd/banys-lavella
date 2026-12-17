(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.remove('no-js');
  var WA = '34646983919';
  var MAIL = 'casabanyscati@gmail.com';

  // Si una foto no carga, se prueba una de reserva y, si tampoco, se oculta (nunca un icono roto)
  var FALLBACK = 'https://images.unsplash.com/photo-1709035132887-20ccf1a426d8?auto=format&fit=crop&w=1200&q=70';
  function broken(img) {
    if (!img.dataset.fb) { img.dataset.fb = '1'; img.removeAttribute('srcset'); img.src = FALLBACK; return; }
    img.classList.add('broken');
  }
  d.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () { broken(img); });
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) broken(img);
  });

  // Menú móvil
  var btn = d.querySelector('.menu-btn'), nav = d.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  // Aparición suave
  var rv = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  // Fechas
  function iso(dt) { var z = dt.getTimezoneOffset() * 60000; return new Date(dt - z).toISOString().slice(0, 10); }
  function fmt(v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  var today = iso(new Date());
  d.querySelectorAll('input[type="date"]').forEach(function (i) { i.min = today; });
  d.querySelectorAll('[data-in]').forEach(function (inp) {
    var out = d.getElementById(inp.getAttribute('data-in'));
    if (!out) return;
    inp.addEventListener('change', function () {
      if (!inp.value) return;
      var n = new Date(inp.value + 'T12:00:00'); n.setDate(n.getDate() + 1);
      out.min = iso(n);
      if (!out.value || out.value <= inp.value) out.value = iso(n);
    });
  });

  // Pestañas
  d.querySelectorAll('[role="tablist"]').forEach(function (tl) {
    var tabs = tl.querySelectorAll('[role="tab"]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) {
          var on = o === t;
          o.setAttribute('aria-selected', on ? 'true' : 'false');
          o.tabIndex = on ? 0 : -1;
          var p = d.getElementById(o.getAttribute('aria-controls'));
          if (p) p.hidden = !on;
        });
      });
      t.addEventListener('keydown', function (e) {
        var list = Array.prototype.slice.call(tabs), i = list.indexOf(t);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var n = list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
          n.focus(); n.click();
        }
      });
    });
  });

  // Parámetros de la URL rellenan el formulario (desde el buscador de la portada o los packs)
  var q = new URLSearchParams(location.search);
  ['entrada', 'salida', 'personas', 'tipo', 'pack'].forEach(function (k) {
    var el = d.getElementById('r-' + k);
    if (el && q.get(k)) el.value = q.get(k);
  });

  function val(f, n) { var el = f.elements[n]; return el ? String(el.value || '').trim() : ''; }
  function checked(f, n) { return Array.prototype.slice.call(f.querySelectorAll('input[name="' + n + '"]:checked')).map(function (i) { return i.value; }); }
  function fail(f, msg) { var e = f.querySelector('.err'); if (e) { e.textContent = msg; e.classList.add('show'); e.focus && e.setAttribute('tabindex', '-1'); } }
  function clear(f) { var e = f.querySelector('.err'); if (e) e.classList.remove('show'); }
  function okMsg(f) { var o = f.querySelector('.ok'); if (o) o.classList.add('show'); }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  // Formulario de reserva → WhatsApp o email ya redactado
  var rf = d.getElementById('form-reserva');
  if (rf) {
    rf.addEventListener('submit', function (e) {
      e.preventDefault(); clear(rf);
      var via = e.submitter && e.submitter.value === 'mail' ? 'mail' : 'wa';
      var ent = val(rf, 'entrada'), sal = val(rf, 'salida'), nom = val(rf, 'nombre'), tel = val(rf, 'telefono'), em = val(rf, 'email');
      if (!ent || !sal) return fail(rf, 'Indica la fecha de entrada y de salida.');
      if (sal <= ent) return fail(rf, 'La salida tiene que ser posterior a la entrada.');
      if (!nom) return fail(rf, 'Dinos tu nombre para preparar la reserva.');
      if (!tel && !em) return fail(rf, 'Déjanos un teléfono o un email para confirmarte.');
      if (em && !emailOk(em)) return fail(rf, 'Revisa el email, parece que falta algo.');
      if (!rf.elements['acepto'].checked) return fail(rf, 'Acepta la política de privacidad para enviar la solicitud.');
      var noches = Math.round((new Date(sal) - new Date(ent)) / 86400000);
      var extras = checked(rf, 'extras');
      var txt = 'Hola, quiero solicitar una reserva en Casa de Banys L\'Avellà:\n' +
        '• Entrada: ' + fmt(ent) + '\n• Salida: ' + fmt(sal) + ' (' + noches + (noches === 1 ? ' noche' : ' noches') + ')\n' +
        '• Personas: ' + val(rf, 'personas') + '\n• Habitación: ' + val(rf, 'tipo') + '\n' +
        (val(rf, 'pack') && val(rf, 'pack') !== 'Sin pack' ? '• Escapada: ' + val(rf, 'pack') + '\n' : '') +
        (extras.length ? '• Extras: ' + extras.join(', ') + '\n' : '') +
        (val(rf, 'comentarios') ? '• Comentarios: ' + val(rf, 'comentarios') + '\n' : '') +
        '\nNombre: ' + nom + (tel ? '\nTeléfono: ' + tel : '') + (em ? '\nEmail: ' + em : '');
      if (via === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Solicitud de reserva ' + fmt(ent) + ' - ' + nom) + '&body=' + encodeURIComponent(txt);
      else window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      okMsg(rf);
    });
  }

  // Contacto → email
  var cf = d.getElementById('form-contacto');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); clear(cf);
      var nom = val(cf, 'nombre'), em = val(cf, 'email'), msg = val(cf, 'mensaje');
      if (!nom || !msg) return fail(cf, 'Escribe tu nombre y tu mensaje.');
      if (!emailOk(em)) return fail(cf, 'Necesitamos un email válido para responderte.');
      if (!cf.elements['acepto'].checked) return fail(cf, 'Acepta la política de privacidad para enviar el mensaje.');
      var body = msg + '\n\n' + nom + '\n' + em + (val(cf, 'telefono') ? '\n' + val(cf, 'telefono') : '');
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(val(cf, 'asunto') + ' - ' + nom) + '&body=' + encodeURIComponent(body);
      okMsg(cf);
    });
  }

  // Tarjeta regalo → WhatsApp
  var gf = d.getElementById('form-regalo');
  if (gf) {
    gf.addEventListener('submit', function (e) {
      e.preventDefault(); clear(gf);
      var para = val(gf, 'para'), de = val(gf, 'de');
      if (!para || !de) return fail(gf, 'Dinos para quién es y de parte de quién.');
      var txt = 'Hola, quiero una tarjeta regalo de Casa de Banys L\'Avellà:\n• Regalo: ' + val(gf, 'regalo') + '\n• Para: ' + para + '\n• De parte de: ' + de +
        (val(gf, 'dedicatoria') ? '\n• Dedicatoria: "' + val(gf, 'dedicatoria') + '"' : '');
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      okMsg(gf);
    });
  }

  var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
