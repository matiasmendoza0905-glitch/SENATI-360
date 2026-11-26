/* Orquesta: bienvenida → video → visor panorámico. */
(function () {
  var S = SENATI;

  function wireControls() {
    document.getElementById('btn-zoom-in').addEventListener('click', function () { S.Navigation.zoom(-12); });
    document.getElementById('btn-zoom-out').addEventListener('click', function () { S.Navigation.zoom(12); });
    var full = document.getElementById('btn-full');
    var root = document.documentElement;
    if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) { full.hidden = true; return; }
    full.addEventListener('click', function () {
      var on = document.fullscreenElement || document.webkitFullscreenElement;
      if (on) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
      else { (root.requestFullscreen || root.webkitRequestFullscreen).call(root); }
    });
  }

  async function begin() {
    // El panorama inicial se carga mientras suena el video.
    var panoReady = S.Navigation.start(S.START);
    await S.Transition.play();
    await Promise.race([panoReady, new Promise(function (r) { setTimeout(r, 10000); })]);
    S.Welcome.hide();                       // (por si el video no llegó a mostrarse)
    S.Transition.hide();                    // fundido del video hacia el panorama
    var hint = document.getElementById('hint');
    hint.hidden = false;
    setTimeout(function () { hint.classList.add('fade'); }, 6000);
  }

  wireControls();
  S.Welcome.onStart(function () {
    // El video empieza dentro del mismo gesto de clic (requisito de autoplay).
    begin();
    // La bienvenida se oculta cuando el video ya cubre la pantalla.
    var v = document.getElementById('intro-video');
    var hide = function () { S.Welcome.hide(); };
    v.addEventListener('playing', hide, { once: true });
    setTimeout(hide, 4200);
  });
})();
