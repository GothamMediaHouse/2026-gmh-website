/* Gotham Media House — 2026 site */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero loop: phone-size file on small screens, no autoplay with reduced motion.
  var loop = document.getElementById('heroLoop');
  var pauseBtn = document.getElementById('heroPause');
  if (loop) {
    var small = window.matchMedia('(max-width: 900px)').matches;
    loop.src = loop.getAttribute(small ? 'data-src-small' : 'data-src');
    loop.muted = true;
    var paused = reduce;
    function setLabel(){ if(!pauseBtn) return; pauseBtn.textContent = paused ? 'Play' : 'Pause'; pauseBtn.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video'); }
    function playLoop(){ var p = loop.play(); if (p && p.catch) p.catch(function(){}); }
    if (!paused) playLoop();
    setLabel();
    if (pauseBtn) pauseBtn.addEventListener('click', function(){ paused = !paused; if (paused) loop.pause(); else playLoop(); setLabel(); });
  }

  // Reel player: opens full reel with sound, optionally at a start time.
  var reel = document.getElementById('reel');
  if (reel) {
    var rv = reel.querySelector('video');
    var closeBtn = reel.querySelector('.close');
    var lastFocus = null;
    function openReel(t){
      lastFocus = document.activeElement;
      reel.classList.add('open'); reel.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      if (loop) loop.pause();
      if (!rv.getAttribute('src')) rv.src = rv.getAttribute('data-src');
      var start = function(){ try { rv.currentTime = t || 0; } catch(e){} var p = rv.play(); if (p && p.catch) p.catch(function(){}); };
      if (rv.readyState >= 1) start(); else rv.addEventListener('loadedmetadata', start, { once:true });
      closeBtn.focus();
    }
    function closeReel(){
      rv.pause();
      reel.classList.remove('open'); reel.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
      if (loop && !paused) playLoop();
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll('[data-reel]').forEach(function(el){
      el.addEventListener('click', function(e){ e.preventDefault(); openReel(parseFloat(el.getAttribute('data-reel')) || 0); });
    });
    closeBtn.addEventListener('click', closeReel);
    reel.addEventListener('click', function(e){ if (e.target === reel) closeReel(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && reel.classList.contains('open')) closeReel(); });
  }

  // Inquiry form: same endpoint and fields as before (emails info@ via Showcaller Studio's sender).
  var form = document.getElementById('inquiryForm');
  // A Services page link can preselect the project type (contact/?type=...).
  if (form) { try { var want = new URLSearchParams(location.search).get('type');
    if (want) form.querySelectorAll('input[name="type"]').forEach(function(r){ if (r.value === want) r.checked = true; }); } catch(e){} }
  if (form) {
    var ENDPOINT = 'https://showcallerstudio.com/api/gmh-inquiry';
    var status = document.getElementById('inqStatus');
    var submit = document.getElementById('inqSubmit');
    var opened = Date.now();
    var mail = document.querySelector('a[href^="mailto:"]');
    var FALLBACK = mail ? ' You can also email <a href="' + mail.getAttribute('href') + '">' + mail.textContent + '</a>.' : '';
    function say(msg, err){ status.innerHTML = msg; status.classList.toggle('err', !!err); }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var need = [['inqName','Add your name.'],['inqEmail','Add an email so we can reply.'],['inqMessage','Add a line about the project.']];
      var bad = null;
      need.forEach(function(n){
        var el = document.getElementById(n[0]);
        var ok = el.value.trim() !== '' && (n[0] !== 'inqEmail' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = [el, n[0] === 'inqEmail' && el.value.trim() ? 'That email doesn\u2019t look right.' : n[1]];
      });
      if (bad) { say(bad[1], true); bad[0].focus(); return; }
      var data = {};
      new FormData(form).forEach(function(v, k){ data[k] = v; });
      data.ms = Date.now() - opened;
      submit.disabled = true; say('Sending\u2026');
      fetch(ENDPOINT, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok && j.ok, j: j }; }); })
        .then(function(res){
          if (res.ok) {
            form.classList.add('sent');
            say('Thanks, ' + data.name.split(' ')[0].replace(/[<>&]/g,'') + '. Your note is in, and Matt will reply by email.');
          } else {
            say((res.j && res.j.error ? res.j.error : 'It didn\u2019t send.') + FALLBACK, true);
          }
        })
        .catch(function(){ say('It didn\u2019t send.' + FALLBACK, true); })
        .then(function(){ submit.disabled = false; });
    });
  }
})();

/* Film player: YouTube, loaded only when opened (privacy-enhanced domain). */
(function(){
  var modal = document.getElementById('film');
  if (!modal) return;
  var box = modal.querySelector('.yt'), closeBtn = modal.querySelector('.close'), last = null;
  var loop = document.getElementById('heroLoop');
  function open(id){
    last = document.activeElement;
    box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1" title="Film player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow = 'hidden';
    if (loop) loop.pause();
    closeBtn.focus();
  }
  function close(){
    box.innerHTML = '';
    modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow = '';
    if (last) last.focus();
  }
  document.querySelectorAll('[data-yt]').forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); open(el.getAttribute('data-yt')); });
  });
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', function(e){ if (e.target === modal) close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
})();
