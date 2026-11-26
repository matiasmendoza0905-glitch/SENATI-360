/* Video de transición a pantalla completa, con salidas de emergencia. */
window.SENATI = window.SENATI || {};

SENATI.Transition = (function () {
  /** Resuelve cuando el video termina, falla o el usuario pulsa "Continuar". */
  function play() {
    var screen = document.getElementById('intro');
    var video = document.getElementById('intro-video');
    var btn = document.getElementById('intro-continue');

    return new Promise(function (resolve) {
      var finished = false, started = false, startTimer, maxTimer;

      function finish(reason) {
        if (finished) return;
        finished = true;
        clearTimeout(startTimer); clearTimeout(maxTimer);
        btn.hidden = true;
        resolve(reason);
      }
      function showContinue() { if (!finished) btn.hidden = false; }
      function onStarted() {
        if (started) return;
        started = true; clearTimeout(startTimer);
        screen.classList.add('on'); screen.setAttribute('aria-hidden', 'false');
        var d = isFinite(video.duration) ? video.duration : 10;
        maxTimer = setTimeout(function () { finish('timeout'); }, (d + 4) * 1000);
      }

      video.controls = false;
      video.addEventListener('playing', onStarted, { once: true });
      video.addEventListener('ended', function () { finish('ended'); }, { once: true });
      video.addEventListener('error', function () { finish('error'); }, { once: true });
      btn.onclick = function () { finish('manual'); };

      // si no arranca en 4 s, ofrecer salida manual
      startTimer = setTimeout(function () { if (!started) { screen.classList.add('on'); showContinue(); } }, 4000);

      video.currentTime = 0;
      var p = video.play();
      if (p && p.catch) {
        p.catch(function () {            // el navegador rechazó el audio: reintentar sin sonido
          video.muted = true;
          var q = video.play();
          if (q && q.catch) q.catch(function () { screen.classList.add('on'); showContinue(); });
        });
      }
    });
  }

  function hide() {
    var screen = document.getElementById('intro');
    screen.classList.remove('on'); screen.setAttribute('aria-hidden', 'true');
    var v = document.getElementById('intro-video');
    setTimeout(function () { v.pause(); }, 900);
  }

  return { play: play, hide: hide };
})();
