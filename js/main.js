(function () {
  'use strict';

  // Anno nel footer
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Menu mobile
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Apri menu' : 'Chiudi menu');
      nav.classList.toggle('is-open', !open);
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Apri menu');
        nav.classList.remove('is-open');
      });
    });
  }

  // Filtri portfolio
  var filters = document.querySelectorAll('.filter');
  var projects = document.querySelectorAll('.project');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projects.forEach(function (p) {
        p.hidden = !(cat === 'all' || p.getAttribute('data-cat') === cat);
      });
    });
  });

  // Filtri video: gestiti in js/app.js (funzionano anche con i video caricati dal database)

  // Validazione form (lato client; l'invio reale richiede un servizio, vedi README)
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form-status');

    function setError(field, message) {
      var err = field.parentElement.querySelector('.error');
      if (message) {
        field.setAttribute('aria-invalid', 'true');
        err.textContent = message;
        err.hidden = false;
      } else {
        field.removeAttribute('aria-invalid');
        err.textContent = '';
        err.hidden = true;
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var email = form.elements.email;
      var message = form.elements.message;
      var valid = true;

      setError(name, name.value.trim() ? '' : 'Inserisci il nome.');
      setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Inserisci un indirizzo email valido.');
      setError(message, message.value.trim() ? '' : 'Scrivi un messaggio.');

      [name, email, message].forEach(function (f) {
        if (f.getAttribute('aria-invalid') === 'true') valid = false;
      });

      if (!valid) {
        status.textContent = '';
        status.className = 'form-status err';
        status.textContent = 'Controlla i campi evidenziati.';
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }

      // Qui va collegato il backend (es. Formspree, Netlify Forms, o un endpoint proprio).
      // Fino ad allora, il messaggio viene aperto nel client di posta.
      var subject = encodeURIComponent(form.elements.subject.value || 'Richiesta dal sito');
      var body = encodeURIComponent(
        'Nome: ' + name.value + '\nEmail: ' + email.value + '\n\n' + message.value
      );
      window.location.href = 'mailto:3dfilm@tridifactory.it?subject=' + subject + '&body=' + body;
      status.className = 'form-status ok';
      status.textContent = 'Si apre il tuo client di posta per inviare il messaggio.';
    });
  }
})();
