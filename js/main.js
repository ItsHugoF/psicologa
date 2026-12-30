/* Web psicóloga accesible · JS sin dependencias
   Todo funciona también sin JavaScript (salvo los extras: panel, respiración y lectura en voz alta). */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var osReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var avisos = $('#avisos');

  function announce(msg) {
    if (!avisos) return;
    avisos.textContent = '';
    setTimeout(function () { avisos.textContent = msg; }, 60);
  }
  function motionAllowed() {
    if (html.classList.contains('a11y-motion')) return false;
    if (html.classList.contains('a11y-motion-on')) return true;
    return !osReducedMotion.matches;
  }

  /* =====================================================
     1. Preferencias de accesibilidad
     ===================================================== */
  var KEY = 'a11y-prefs';
  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prefs = {}; }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function applyPrefs() {
    if (prefs.theme && prefs.theme !== 'light') html.setAttribute('data-theme', prefs.theme);
    else html.removeAttribute('data-theme');

    if (prefs.text && prefs.text !== '100') html.setAttribute('data-text', prefs.text);
    else html.removeAttribute('data-text');

    ['spacing', 'cursor', 'easy', 'links'].forEach(function (k) {
      html.classList.toggle('a11y-' + k, !!prefs[k]);
    });
    // Animaciones: si no se ha elegido nada, se respeta la preferencia del sistema
    html.classList.toggle('a11y-motion', prefs.motion === true);
    html.classList.toggle('a11y-motion-on', prefs.motion === false);
    html.classList.toggle('ruler-on', !!prefs.ruler);

    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(html).getPropertyValue('--page').trim() || '#FFFFFF');
    if (!motionAllowed()) $$('[data-split], [data-animate]').forEach(function (el) { el.classList.add('is-in'); });
  }

  function syncPanel() {
    var form = $('#ajustes .panel-body');
    if (!form) return;
    $$('input[name="text"]', form).forEach(function (r) { r.checked = r.value === (prefs.text || '100'); });
    $$('input[name="theme"]', form).forEach(function (r) { r.checked = r.value === (prefs.theme || 'light'); });
    ['easy', 'spacing', 'ruler', 'links', 'cursor'].forEach(function (k) {
      var i = $('input[name="' + k + '"]', form); if (i) i.checked = !!prefs[k];
    });
    var m = $('input[name="motion"]', form);
    if (m) m.checked = prefs.motion === undefined ? osReducedMotion.matches : prefs.motion;
  }

  var panel = $('#ajustes');
  var lastOpener = null;

  function openPanel(opener) {
    lastOpener = opener || document.activeElement;
    syncPanel();
    if (typeof panel.showModal === 'function') panel.showModal();
    else panel.setAttribute('open', '');
    var first = $('input:checked', panel) || $('input', panel);
    if (first) first.focus();
  }
  function closePanel() {
    if (typeof panel.close === 'function') panel.close(); else panel.removeAttribute('open');
  }

  if (panel) {
    $$('[data-open-a11y]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openPanel(b); });
    });
    $$('[data-close-a11y]', panel).forEach(function (b) { b.addEventListener('click', closePanel); });
    panel.addEventListener('close', function () {
      if (lastOpener && document.contains(lastOpener) && lastOpener.offsetParent !== null) lastOpener.focus();
      else { var btn = $('.header-actions [data-open-a11y]'); if (btn) btn.focus(); }
    });
    // Cerrar al pulsar fuera del panel
    panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });

    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (!t.name) return;
      if (t.type === 'radio') prefs[t.name] = t.value;
      else if (t.type === 'checkbox') prefs[t.name] = t.checked;
      save(); applyPrefs();
    });

    $('#a11y-reset').addEventListener('click', function () {
      prefs = {}; save(); applyPrefs(); syncPanel();
      announce('Opciones restablecidas.');
    });
  }
  applyPrefs();
  osReducedMotion.addEventListener && osReducedMotion.addEventListener('change', syncPanel);

  /* =====================================================
     2. Menú móvil
     ===================================================== */
  var toggle = $('.menu-toggle');
  var nav = $('#menu');
  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
  }

  /* Al saltar a una sección, el foco va a su título (útil con lector de pantalla y teclado) */
  $$('a[href^="#"]:not([data-open-a11y])').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      var heading = target.matches('h1,h2,h3') ? target : $('h1, h2', target);
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        setTimeout(function () { heading.focus({ preventScroll: true }); }, 0);
      }
    });
  });

  /* =====================================================
     3. Titulares palabra a palabra e ilustraciones que se dibujan
     El texto original queda intacto para lectores de pantalla.
     ===================================================== */
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  $$('[data-split]').forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute('data-text', text);
    el.innerHTML = '<span class="visually-hidden">' + esc(text) + '</span><span class="kw" aria-hidden="true">' +
      text.split(/\s+/).map(function (w, i) { return '<span class="w"><span style="--i:' + i + '">' + esc(w) + '</span></span>'; }).join(' ') +
      '</span>';
  });

  var animated = $$('[data-split], [data-animate]');
  if (!('IntersectionObserver' in window) || !motionAllowed()) {
    animated.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target; io.unobserve(t);
        // Dos fotogramas de espera para que el navegador pinte primero el estado inicial
        requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { t.classList.add('is-in'); }, 60); }); });
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    animated.forEach(function (el) { io.observe(el); });
  }

  /* =====================================================
     5. Leer la página en voz alta
     ===================================================== */
  var synth = window.speechSynthesis;
  var ttsButtons = $$('[data-tts]');
  var reading = false;
  var queue = [];
  var current = null;

  function spanishVoice() {
    if (!synth) return null;
    var voices = synth.getVoices();
    return voices.filter(function (v) { return /^es(-ES)?$/i.test(v.lang) || /^es-ES/i.test(v.lang); })[0] ||
           voices.filter(function (v) { return /^es/i.test(v.lang); })[0] || null;
  }
  function isReadable(el) {
    if (el.closest('[aria-hidden="true"], form, .visually-hidden, .breathe-stage, dialog, figure')) return false;
    if (typeof el.checkVisibility === 'function') return el.checkVisibility();
    return el.offsetParent !== null;
  }
  function setTtsUi(on) {
    ttsButtons.forEach(function (b) {
      b.classList.toggle('is-speaking', on);
      var l = $('[data-tts-label]', b);
      if (l) l.textContent = on ? 'Detener la lectura' : 'Escuchar esta página';
    });
  }
  function clearCurrent() { if (current) current.classList.remove('tts-current'); current = null; }
  function stopReading() {
    reading = false; queue = []; clearCurrent();
    if (synth) synth.cancel();
    setTtsUi(false);
  }
  function speakNext() {
    clearCurrent();
    if (!reading || !queue.length) { stopReading(); return; }
    current = queue.shift();
    current.classList.add('tts-current');
    current.scrollIntoView({ block: 'center', behavior: motionAllowed() ? 'smooth' : 'auto' });
    var u = new SpeechSynthesisUtterance((current.getAttribute('data-text') || current.textContent).replace(/\s+/g, ' ').trim());
    u.lang = 'es-ES'; u.rate = 0.95;
    var v = spanishVoice(); if (v) u.voice = v;
    u.onend = speakNext;
    u.onerror = function () { stopReading(); };
    synth.speak(u);
  }
  function startReading() {
    stopBreathing();
    queue = $$('main h1, main h2, main h3, main h4, main p, main dt, main dd, main summary, main li:not(:has(h3, h4, p))').filter(isReadable);
    // Evita leer dos veces un párrafo dentro de un elemento ya en la cola
    queue = queue.filter(function (el) { return !queue.some(function (o) { return o !== el && o.contains(el); }); });
    reading = true; setTtsUi(true);
    synth.cancel();
    speakNext();
  }
  if (synth && 'SpeechSynthesisUtterance' in window) {
    ttsButtons.forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () {
        if (reading) stopReading();
        else { if (panel && panel.open) closePanel(); startReading(); }
      });
    });
    synth.getVoices();
    window.addEventListener('pagehide', function () { synth.cancel(); });
  }

  /* =====================================================
     6. Respira conmigo
     ===================================================== */
  var bBtn = $('#btn-respirar');
  var core = $('.breathe-core');
  var countEl = $('.breathe-count');
  var statusEl = $('#estado-respiracion');
  var breathing = false;
  var timers = [];
  var audioCtx = null;
  var PATTERNS = {
    '4-0-6': [
      { key: 'in', secs: 4, text: 'Coge aire' },
      { key: 'out', secs: 6, text: 'Suelta el aire despacio' }
    ],
    '4-4-4-4': [
      { key: 'in', secs: 4, text: 'Coge aire' },
      { key: 'hold', secs: 4, text: 'Mantén el aire' },
      { key: 'out', secs: 4, text: 'Suelta el aire' },
      { key: 'hold', secs: 4, text: 'Espera' }
    ]
  };
  var TOTAL_MS = 60000;

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function tone(from, to, secs) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.linearRampToValueAtTime(to, t + secs);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.6);
      gain.gain.setValueAtTime(0.09, t + secs - 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + secs - 0.05);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t); osc.stop(t + secs);
    } catch (e) {}
  }
  function say(text) {
    if (!synth) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES'; u.rate = 0.85;
    var v = spanishVoice(); if (v) u.voice = v;
    synth.cancel(); synth.speak(u);
  }
  function phase(list, idx, startedAt) {
    if (!breathing) return;
    if (Date.now() - startedAt >= TOTAL_MS && idx % list.length === 0) { finishBreathing(); return; }
    var p = list[idx % list.length];
    var useVoice = $('#guia-voz').checked;

    statusEl.textContent = p.text;
    if (useVoice) say(p.text); else announce(p.text);
    if ($('#guia-sonido').checked) {
      if (p.key === 'in') tone(196, 294, p.secs);
      if (p.key === 'out') tone(294, 196, p.secs);
    }
    if ($('#guia-vibracion').checked && navigator.vibrate) {
      navigator.vibrate(p.key === 'in' ? 300 : p.key === 'out' ? [120, 120, 120] : 60);
    }
    core.style.setProperty('--breath-ms', p.secs + 's');
    core.style.transitionDuration = p.secs + 's';
    if (p.key === 'in') core.classList.add('grow');
    if (p.key === 'out') core.classList.remove('grow');

    for (var s = 0; s < p.secs; s++) {
      (function (n) { later(function () { countEl.textContent = n; }, (p.secs - n) * 1000); })(p.secs - s);
    }
    later(function () { phase(list, idx + 1, startedAt); }, p.secs * 1000);
  }
  function startBreathing() {
    if (reading) stopReading();
    breathing = true;
    bBtn.textContent = 'Parar';
    var sel = $('input[name="ritmo"]:checked');
    var list = PATTERNS[sel ? sel.value : '4-0-6'];
    statusEl.textContent = 'Ponte cómodo o cómoda.';
    if ($('#guia-voz').checked) say('Vamos a empezar. Ponte cómodo o cómoda.'); else announce('Vamos a empezar.');
    later(function () { phase(list, 0, Date.now()); }, 2500);
  }
  function stopBreathing(msg) {
    if (!breathing) return;
    breathing = false;
    clearTimers();
    if (synth) synth.cancel();
    if (navigator.vibrate) navigator.vibrate(0);
    core.classList.remove('grow');
    core.style.transitionDuration = '1.2s';
    countEl.textContent = '';
    bBtn.textContent = 'Empezar';
    statusEl.textContent = msg || 'Parado. Puedes volver a empezar cuando quieras.';
    if (!msg) announce('Ejercicio detenido.');
  }
  function finishBreathing() {
    var msg = 'Ya está. Fíjate en cómo notas ahora el cuerpo.';
    var voice = $('#guia-voz').checked;
    stopBreathing(msg);
    if (voice) say(msg); else announce(msg);
  }
  if (bBtn && core) {
    bBtn.addEventListener('click', function () { if (breathing) stopBreathing(); else startBreathing(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && breathing) stopBreathing(); });
  }

  /* =====================================================
     7. Formulario de cita
     ===================================================== */
  var form = $('#form-cita');
  if (form) {
    var summary = $('#resumen-errores');
    var ok = $('#form-ok');
    var tel = $('#f-telefono');
    var mail = $('#f-email');

    var updateVia = function () {
      var via = ($('input[name="via"]:checked', form) || {}).value;
      var needPhone = via === 'telefono' || via === 'whatsapp';
      tel.required = needPhone; mail.required = !needPhone;
      $('[data-req-phone]', form).hidden = !needPhone;
      $('[data-req-email]', form).hidden = needPhone;
    };
    $$('input[name="via"]', form).forEach(function (r) { r.addEventListener('change', updateVia); });
    updateVia();
    // Vuelta desde enviar.php sin JavaScript en el envío
    if (/[?&]enviado=1/.test(location.search)) { ok.hidden = false; setTimeout(function () { ok.focus(); }, 300); }

    var setError = function (input, msg) {
      var err = document.getElementById('e-' + input.id.replace('f-', ''));
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (err) { err.textContent = msg; err.hidden = false; }
      } else {
        input.removeAttribute('aria-invalid');
        if (err) { err.textContent = ''; err.hidden = true; }
      }
    };

    var validate = function () {
      var errors = [];
      var nombre = $('#f-nombre');
      var priv = $('#f-privacidad');
      [nombre, tel, mail, priv].forEach(function (i) { setError(i, ''); });

      if (!nombre.value.trim()) errors.push([nombre, 'Escribe tu nombre.']);
      if (tel.required) {
        var digits = tel.value.replace(/\D/g, '');
        if (!digits) errors.push([tel, 'Escribe tu teléfono para poder contestarte.']);
        else if (digits.length < 9) errors.push([tel, 'El teléfono parece incompleto: debe tener al menos 9 números.']);
      }
      if (mail.required) {
        if (!mail.value.trim()) errors.push([mail, 'Escribe tu correo electrónico para poder contestarte.']);
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) errors.push([mail, 'El correo no es correcto. Debe ser como nombre@ejemplo.com.']);
      }
      if (!priv.checked) errors.push([priv, 'Marca la casilla de la política de privacidad para poder enviar.']);
      errors.forEach(function (e) { setError(e[0], e[1]); });
      return errors;
    };

    var showSummary = function (errors) {
      var ul = $('ul', summary);
      ul.innerHTML = '';
      errors.forEach(function (e) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + e[0].id;
        a.textContent = e[1];
        a.addEventListener('click', function (ev) { ev.preventDefault(); e[0].focus(); });
        li.appendChild(a); ul.appendChild(li);
      });
      $('h4', summary).textContent = errors.length === 1 ? 'Falta 1 dato' : 'Faltan ' + errors.length + ' datos';
      summary.hidden = false;
      summary.focus();
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ok.hidden = true;
      var errors = validate();
      if (errors.length) { showSummary(errors); return; }
      summary.hidden = true;

      var btn = $('button[type="submit"]', form);
      btn.disabled = true; btn.textContent = 'Enviando…';
      announce('Enviando el mensaje…');

      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r; })
        .then(function () {
          form.reset(); updateVia();
          ok.hidden = false; ok.focus();
        })
        .catch(function () {
          var ul = $('ul', summary); ul.innerHTML = '';
          var li = document.createElement('li');
          li.innerHTML = 'El formulario no funciona en este momento. Llámame al <a href="tel:+34600000000">600 000 000</a> o escríbeme a <a href="mailto:hola@martalois.es">hola@martalois.es</a>.';
          ul.appendChild(li);
          $('h4', summary).textContent = 'No se ha enviado';
          summary.hidden = false; summary.focus();
        })
        .then(function () { btn.disabled = false; btn.textContent = 'Enviar'; });
    });
  }

  /* =====================================================
     8. Guía de lectura
     ===================================================== */
  var ruler = $('.ruler');
  if (ruler) {
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && html.classList.contains('ruler-on')) ruler.style.top = e.clientY + 'px';
    }, { passive: true });
  }
})();
