/* Navegación entre ubicaciones con avance estilo Street View
   (giro hacia el destino + zoom de aproximación + fundido espacial). */
window.SENATI = window.SENATI || {};

SENATI.Navigation = (function () {
  var S = SENATI;
  var cur = null, busy = false, prefetched = {};
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg>';

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function delta(from, to) { return ((to - from + 540) % 360) - 180; }

  function tween(ms, fn, easing, token) {
    return new Promise(function (resolve) {
      var t0 = performance.now(), f = easing || ease;
      (function step(now) {
        if (token && token.cancel) return resolve();
        var p = Math.min(1, (now - t0) / ms);
        fn(f(p), p);
        if (p < 1) requestAnimationFrame(step); else resolve();
      })(t0);
    });
  }

  function hotspotsFor(loc) {
    return loc.links.map(function (l) {
      return {
        pitch: l.pitch, yaw: l.yaw, type: 'custom', cssClass: 'hs',
        createTooltipFunc: function (div) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'hs-btn' + (l.kind === 'back' ? ' back' : '');
          b.title = l.label || '';
          b.setAttribute('aria-label', l.label || 'Avanzar');
          b.innerHTML = ARROW;
          div.appendChild(b);
        },
        clickHandlerFunc: function () { travel(l); }
      };
    });
  }

  function prefetch(loc) {
    loc.links.forEach(function (l) {
      var d = S.byId(l.to);
      if (d && !prefetched[d.image]) { prefetched[d.image] = true; var i = new Image(); i.src = d.image; }
    });
  }

  function updateLabel(loc) {
    var el = document.getElementById('locname');
    el.innerHTML = loc.name + '<small>' + (S.indexOf(loc.id) + 1) + '/' + S.LOCATIONS.length + '</small>';
    el.hidden = false;
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 3500);
  }

  /** Primera entrada al visor (después del video). */
  function start(id) {
    var loc = S.byId(id);
    cur = S.Panorama.create(loc, loc.view, hotspotsFor(loc));
    return cur.ready.then(function (ok) {
      if (ok) { cur.el.classList.add('show'); onEnter(loc); }
      return ok;
    });
  }

  function onEnter(loc) {
    updateLabel(loc);
    document.getElementById('controls').hidden = false;
    prefetch(loc);
  }

  async function travel(link) {
    if (busy || !cur) return;
    var dest = S.byId(link.to);
    if (!dest) return;
    busy = true;
    var stage = document.getElementById('stage');
    stage.classList.add('travelling');

    var a = cur.viewer, token = { cancel: false };
    var y0 = a.getYaw(), p0 = a.getPitch(), h0 = a.getHfov();
    var dy = delta(y0, link.yaw);
    var pT = Math.max(-25, Math.min(15, link.pitch * 0.4));
    var hT = Math.max(S.Panorama.MIN_HFOV, h0 * 0.52);

    // Panorama destino: nace con la orientación de llegada y un poco más cerrado
    var a1 = link.arrival, startH = Math.max(S.Panorama.MIN_HFOV, a1.hfov * 0.78);
    var next = S.Panorama.create(dest, { yaw: a1.yaw, pitch: a1.pitch, hfov: startH }, hotspotsFor(dest));

    // 1) giro hacia el destino + zoom de aproximación
    var move = tween(1300, function (e) {
      a.setYaw(y0 + dy * e, false);
      a.setPitch(p0 + (pT - p0) * e, false);
      a.setHfov(h0 + (hT - h0) * e, false);
    }, ease, token);

    await sleep(700);
    var ok = await next.ready;
    if (!ok) {                                   // no se pudo cargar: cancelar con gracia
      token.cancel = true; next.destroy();
      await tween(450, function (e) { a.setHfov(a.getHfov() + (h0 - a.getHfov()) * e, false); }, easeOut);
      stage.classList.remove('travelling'); busy = false;
      toast('No se pudo cargar la siguiente ubicación.');
      return;
    }

    // 2) fundido espacial: el nuevo panorama aparece y "termina de llegar"
    next.el.classList.add('show');
    var arrive = tween(1000, function (e) {
      next.viewer.setHfov(startH + (a1.hfov - startH) * e, false);
    }, easeOut);
    await Promise.all([move, arrive, sleep(650)]);

    // 3) limpiar el panorama anterior (libera memoria)
    cur.destroy();
    cur = next;
    stage.classList.remove('travelling');
    onEnter(dest);
    busy = false;
  }

  function zoom(step) {
    if (!cur || busy) return;
    var v = cur.viewer;
    v.setHfov(Math.max(S.Panorama.MIN_HFOV, Math.min(S.Panorama.MAX_HFOV, v.getHfov() + step)), 250);
  }

  return { start: start, zoom: zoom };
})();
