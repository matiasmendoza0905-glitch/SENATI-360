/* ============================================================
   Configuración de ubicaciones del recorrido.
   Para agregar una nueva foto: copia el archivo a assets/images/,
   añade un objeto a "locations" y enlázalo desde otra ubicación.
   Ángulos en grados:
     yaw   0 = centro de la imagen, positivo = derecha, negativo = izquierda (-180..180)
     pitch 0 = horizonte, positivo = arriba, negativo = abajo
   ============================================================ */
window.SENATI = window.SENATI || {};

SENATI.START = 'entrada';

SENATI.LOCATIONS = [
  {
    id: 'entrada',
    name: 'Entrada principal',
    image: 'assets/images/panorama-01.jpeg',
    view: { yaw: -115, pitch: 2, hfov: 95 },          // mira el letrero SENATI y el ingreso
    links: [
      { to: 'patio', kind: 'forward', label: 'Ingresar a la sede',
        yaw: -112, pitch: -9,                          // portón de ingreso, a nivel de suelo
        arrival: { yaw: 10, pitch: 0, hfov: 95 } }     // llega mirando hacia el patio
    ]
  },
  {
    id: 'patio',
    name: 'Patio de ingreso',
    image: 'assets/images/panorama-02.jpeg',
    view: { yaw: 10, pitch: 0, hfov: 95 },
    links: [
      { to: 'entrada', kind: 'back', label: 'Volver a la entrada',
        yaw: -128, pitch: -12,                         // portón por donde se ingresó
        arrival: { yaw: 68, pitch: 0, hfov: 95 } },    // sale mirando hacia la calle
      { to: 'piso-superior', kind: 'forward', label: 'Subir al segundo piso',
        yaw: 53, pitch: -4,                            // escalera del bloque de la derecha
        arrival: { yaw: -108, pitch: -5, hfov: 95 } }  // llega al pasillo, de espaldas a la escalera
    ]
  },
  {
    id: 'piso-superior',
    name: 'Pasillo del segundo piso',
    image: 'assets/images/panorama-03.jpeg',
    view: { yaw: -108, pitch: -5, hfov: 95 },
    links: [
      { to: 'patio', kind: 'back', label: 'Bajar al patio',
        yaw: 72, pitch: -28,                           // escalera hacia abajo
        arrival: { yaw: -127, pitch: 0, hfov: 95 } }
    ]
  }
];

SENATI.byId = function (id) {
  return SENATI.LOCATIONS.find(function (l) { return l.id === id; });
};
SENATI.indexOf = function (id) {
  return SENATI.LOCATIONS.findIndex(function (l) { return l.id === id; });
};
