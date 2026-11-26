/* Capa de visor: crea instancias de Pannellum (equirectangular 360°). */
window.SENATI = window.SENATI || {};

SENATI.Panorama = (function () {
  var MIN_HFOV = 35, MAX_HFOV = 120;
  var debug = /[?&]debug=1/.test(location.search);

  /**
   * @param {object} loc        entrada de SENATI.LOCATIONS
   * @param {object} view       {yaw,pitch,hfov} inicial
   * @param {Array}  hotSpots   configuración de hotspots de Pannellum
   * @returns {{el,viewer,loc,ready:Promise<boolean>,destroy:Function}}
   */
  function create(loc, view, hotSpots) {
    var stage = document.getElementById('stage');
    var el = document.createElement('div');
    el.className = 'pano';
    stage.appendChild(el);

    var done;
    var ready = new Promise(function (r) { done = r; });
    var viewer = pannellum.viewer(el, {
      type: 'equirectangular',
      panorama: loc.image,
      autoLoad: true,
      showControls: false,
      compass: false,
      yaw: view.yaw, pitch: view.pitch, hfov: view.hfov,
      minHfov: MIN_HFOV, maxHfov: MAX_HFOV,
      mouseZoom: true,
      hotSpots: hotSpots || []
    });
    viewer.on('load', function () { done(true); });
    viewer.on('error', function () { done(false); });
    setTimeout(function () { done(false); }, 20000);

    if (debug) {
      viewer.on('mousedown', function (e) {
        var c = viewer.mouseEventToCoords(e);
        console.log('[debug] ' + loc.id + '  pitch: ' + c[0].toFixed(1) + '  yaw: ' + c[1].toFixed(1));
      });
    }

    return {
      el: el, viewer: viewer, loc: loc, ready: ready,
      destroy: function () { try { viewer.destroy(); } catch (e) {} el.remove(); }
    };
  }

  return { create: create, MIN_HFOV: MIN_HFOV, MAX_HFOV: MAX_HFOV };
})();
