/* Pantalla de bienvenida: solo espera el clic del usuario. */
window.SENATI = window.SENATI || {};

SENATI.Welcome = {
  onStart: function (cb) {
    var btn = document.getElementById('btn-start');
    btn.addEventListener('click', function () { btn.disabled = true; cb(); }, { once: true });
  },
  hide: function () { document.getElementById('welcome').classList.add('off'); }
};
