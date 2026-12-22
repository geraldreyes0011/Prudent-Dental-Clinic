(function () {
  'use strict';

  var CLINIC_EMAIL = 'prudentdentalclinic35@gmail.com';
  var MESSENGER = 'https://m.me/prudentdentalclinic';
  /* Announced closures (from the clinic's Facebook advisories). Update as new ones are posted. */
  var CLOSURES = [
    { from: '2026-12-24', to: '2027-01-03', msg: 'The clinic is closed for the holidays from 24 December 2026 and reopens on 4 January 2027. Please pick another date.' }
  ];

  document.documentElement.classList.remove('no-js');
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Holiday notice: shown until its end date, dismissible */
  var notice = document.getElementById('holiday-notice');
  if (notice) {
    var end = new Date(notice.dataset.hideAfter + 'T00:00:00+08:00');
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('pdc-notice') === '1'; } catch (e) {}
    if (new Date() < end && !dismissed) notice.hidden = false;
    notice.querySelector('.notice__close').addEventListener('click', function () {
      notice.hidden = true;
      try { sessionStorage.setItem('pdc-notice', '1'); } catch (e) {}
    });
  }

  /* Sticky header shadow */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 920) setNav(false); });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });

    /* Reveal on scroll */
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revObs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { revObs.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Services tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.service'));
  var panel = document.getElementById('panel-services');
  var sImg = document.getElementById('service-img');
  var sCap = document.getElementById('service-caption');
  var sPh = document.getElementById('service-placeholder');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    var src = tab.dataset.img;
    if (!src) {
      sImg.hidden = true; sPh.hidden = false; sCap.textContent = tab.dataset.caption; document.getElementById('service-note').textContent = tab.dataset.note || '';
    } else {
      sPh.hidden = true; sImg.hidden = false;
      if (sImg.getAttribute('src') !== src) {
        sImg.classList.add('is-fading');
        var pre = new Image();
        pre.onload = pre.onerror = function () {
          sImg.src = src; sImg.alt = tab.dataset.alt;
          requestAnimationFrame(function () { sImg.classList.remove('is-fading'); });
        };
        pre.src = src;
      }
      sCap.textContent = tab.dataset.caption;
    }
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* Gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var current = 0, lastFocus = null;
  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.querySelector('img').alt;
    lbCap.textContent = it.dataset.caption;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lightbox__close').focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (it, i) { it.addEventListener('click', function () { openLb(i); }); });
  lb.querySelector('.lightbox__close').addEventListener('click', closeLb);
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', function () { show(current - 1); });
  lb.querySelector('.lightbox__nav--next').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(lb.querySelectorAll('button'));
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* Appointment form */
  var form = document.getElementById('booking-form');
  var status = document.getElementById('form-status');
  var dateInput = document.getElementById('f-date');
  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  dateInput.min = ymd(new Date());

  function setError(id, msg) {
    var input = document.getElementById(id);
    var field = input.closest('.field');
    document.getElementById(id + '-err').textContent = msg || '';
    field.classList.toggle('has-error', !!msg);
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby', id + '-err');
    return !msg;
  }
  function validate() {
    var ok = true;
    var name = form.name.value.trim();
    ok = setError('f-name', name.length < 2 ? 'Please enter your full name.' : '') && ok;
    var phone = form.phone.value.replace(/[\s\-()]/g, '');
    ok = setError('f-phone', /^(\+?63|0)9\d{9}$/.test(phone) || /^(\+?63|0)?32\d{7}$/.test(phone) ? '' : 'Please enter a valid PH number, e.g. 0917 123 4567.') && ok;
    var email = form.email.value.trim();
    ok = setError('f-email', email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Please check your email address.' : '') && ok;
    ok = setError('f-service', form.service.value ? '' : 'Please choose a reason for your visit.') && ok;
    var dErr = '';
    if (!form.date.value) dErr = 'Please choose a preferred date.';
    else {
      var d = new Date(form.date.value + 'T00:00:00');
      if (form.date.value < ymd(new Date())) dErr = 'Please choose today or a later date.';
      else if (d.getDay() === 0) dErr = 'The clinic is open Monday to Saturday. Please pick another day.';
      else {
        CLOSURES.forEach(function (c) {
          if (form.date.value >= c.from && form.date.value <= c.to) dErr = c.msg;
        });
      }
    }
    ok = setError('f-date', dErr) && ok;
    return ok;
  }
  ['f-name', 'f-phone', 'f-email', 'f-service', 'f-date'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('blur', function () { if (el.closest('.field').classList.contains('has-error')) validate(); });
    el.addEventListener('change', function () { if (el.closest('.field').classList.contains('has-error')) validate(); });
  });

  function buildMessage() {
    var d = new Date(form.date.value + 'T00:00:00');
    var nice = d.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var lines = [
      'Hello Prudent Dental Clinic! I would like to request an appointment.',
      '',
      'Name: ' + form.name.value.trim(),
      'Mobile: ' + form.phone.value.trim()
    ];
    if (form.email.value.trim()) lines.push('Email: ' + form.email.value.trim());
    lines.push('Reason: ' + form.service.value);
    lines.push('Preferred date: ' + nice + ' (' + form.time.value + ')');
    if (form.hmo.value.trim()) lines.push('HMO: ' + form.hmo.value.trim());
    if (form.message.value.trim()) lines.push('', form.message.value.trim());
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form__status';
    status.textContent = '';
    if (!validate()) {
      status.classList.add('is-err');
      status.textContent = 'Please fix the highlighted fields.';
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    var msg = buildMessage();
    var via = form.querySelector('input[name="via"]:checked').value;
    status.classList.add('is-ok');
    if (via === 'email') {
      var href = 'mailto:' + CLINIC_EMAIL + '?subject=' + encodeURIComponent('Appointment request: ' + form.service.value) + '&body=' + encodeURIComponent(msg);
      status.innerHTML = 'Your email app should open with the request filled in. Press send to deliver it. If nothing opened, <a href="' + href + '">open the email</a> or call <a href="tel:+63323677432">(032) 367 7432</a>.';
      window.location.href = href;
    } else {
      copyText(msg).then(function () {
        status.innerHTML = 'Your request has been copied. Messenger is opening in a new tab: paste the message (long-press or Ctrl+V) and send it. If it didn\'t open, <a href="' + MESSENGER + '" target="_blank" rel="noopener">open Messenger</a>.';
      }, function () {
        status.innerHTML = 'Messenger is opening in a new tab. Copy the request below, paste it into the chat and send it. If it didn\'t open, <a href="' + MESSENGER + '" target="_blank" rel="noopener">open Messenger</a>.';
        var ta = document.createElement('textarea');
        ta.className = 'form__copy'; ta.readOnly = true; ta.rows = 7; ta.value = msg;
        ta.setAttribute('aria-label', 'Your appointment request');
        status.appendChild(ta);
        ta.addEventListener('focus', function () { ta.select(); });
      });
      window.open(MESSENGER, '_blank', 'noopener');
    }
  });
})();
