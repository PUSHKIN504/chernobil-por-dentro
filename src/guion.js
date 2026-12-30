/* Guion: cada escena define texto, cámara, estado del modelo y rótulos. [a, b] = valor al empezar y al terminar la escena. */
export const FOTOS = {
  aerea: { a: 'IAEA 02790015 (5613115146).jpg', t: 'La Unidad 4 desde el aire, 1986', c: 'IAEA Imagebank', l: 'CC BY-SA 2.0', alto: 1 },
  pata: { a: "Elephant's Foot, Reactor 4 of Chernobyl Nuclear Power Plant.jpg", t: 'La Pata de Elefante', c: 'SSE Chornobyl NPP', l: 'CC BY 4.0' },
  mando: { a: 'Control Room of Chernobyl Nuclear Power Plant Unit 3.jpg', t: 'Sala de control de la Unidad 3, gemela de la 4', c: 'IAEA Imagebank', l: 'CC BY-SA 2.0' },
  sala: { a: 'RIAN archive 305011 Leningrad nuclear power plant.jpg', t: 'Sala de un reactor del mismo tipo, en Leningrado', c: 'RIA Novosti / Alexey Danichev', l: 'CC BY-SA 3.0' },
  maqueta: { a: 'Chernobyl Reactor 4 model inside.jpg', t: 'Maqueta de las ruinas expuesta en Chernóbil', c: 'ArticCynda', l: 'CC BY-SA 4.0' },
  liquid: { a: 'IAEA 02790019 (5613119300).jpg', t: 'Trabajos de descontaminación, 1986', c: 'IAEA Imagebank', l: 'CC BY-SA 2.0' },
  sarcofago: { a: 'The damaged unit 4 reactor and shelter at Chernobyl (02710138).jpg', t: 'El sarcófago visto desde el agua', c: 'IAEA Imagebank', l: 'CC BY-SA 2.0' },
  arco: { a: 'New Safe Confinement at Chernobyl Nuclear Power Plant October 2016 1.jpg', t: 'El arco antes de su traslado, octubre de 2016', c: 'Tim Porter', l: 'CC BY-SA 4.0' }
};
const hora = (s) => { const T = 83 * 60 + 4 + s; return `01:${String(Math.floor(T / 60) - 60).padStart(2, '0')}:${String(Math.floor(T % 60)).padStart(2, '0')}`; };

export const ESCENAS = [
  { id: 'inicio', alto: 130, cam: [-138, 24, 158], ve: [14, 50, -34], reloj: '26 abr 1986 · 01:22', est: {} },
  { id: 'edificio', alto: 170, cam: [-152, 120, 176], ve: [18, 34, -36], reloj: '01:22', est: {},
    h: 'Un edificio de 71 metros', p: 'Cuatro reactores compartían una sala de turbinas de unos 750 metros. La Unidad 4 estaba en el extremo oeste, y era la más nueva.',
    r: [{ p: [0, 128, -55], t: 'Chimenea ВТ-2', d: '150 m' }, { p: [0, 72, 4], t: 'Sala central 914/2', d: 'techo a +71,5 m' }, { p: [84, 32, 80], t: 'Sala de turbinas' }, { p: [-24, 62, -56], t: 'Bloque auxiliar' }, { p: [-37, 40, -110], t: 'Unidad 3', d: 'en marcha hasta 2000' }, { p: [-62, 14, -38], t: 'Bloque САОР', d: 'agua de emergencia' }] },
  { id: 'corte', alto: 200, cam: [2, 40, 152], ve: [24, 32, 0], reloj: '01:22', est: { corte: [60, 0] },
    h: 'Ábrelo por la mitad', p: 'El reactor no estaba en el sótano. Estaba en un foso de hormigón de 25 metros, con piscinas de agua debajo y una sala de grúas encima.',
    r: [{ p: [0, 48, -3], t: 'Máquina de recarga РЗМ', d: 'puente de 21 m', q: .45 }, { p: [0, 22.8, 0], t: 'Reactor РБМК-1000', d: 'sala 504/2 · 1.661 canales', q: .45 }, { p: [-19.4, 40, 0], t: 'Separadores БС', d: 'sala 804/4', q: .5 }, { p: [-32.8, 16, -3], t: 'Bombas ГЦН', d: 'sala 402/4 · 8 en total', q: .55 }, { p: [85, 16, -4], t: 'Turbogenerador 7', q: .55 }, { p: [2, 1, 0], t: 'Piscina de supresión', d: 'salas 012/7 y 012/15', q: .6 }] },
  { id: 'circuito', alto: 170, cam: [16, 30, 98], ve: [18, 24, 0], reloj: '01:23:04', est: { corte: 0, agua: 1 },
    h: 'El agua que lo mantenía a raya', p: 'Las bombas empujan agua por debajo del reactor. Sube, hierve y el vapor va a la turbina. Esa noche se probaba si la turbina, al frenar, podía seguir moviendo las bombas.', foto: 'mando',
    r: [{ p: [32.8, 15, -3], t: 'Bomba ГЦН', d: '56.800 m³/h entre las ocho' }, { p: [16.4, 40.6, 0], t: 'Separador БС', d: 'el vapor sale por arriba' }, { p: [45, 34, -1.5], t: 'Vapor a la turbina' }, { p: [17, 18.4, -1], t: 'Colectores РГК', d: '22 por lado' }] },
  { id: 'nucleo', alto: 170, cam: [0, 26.4, 29], ve: [0, 23.8, 0], reloj: '01:23:30', est: { corte: 0, agua: 1, sim: 26 },
    h: 'Casi todas las barras, fuera', p: 'El xenón ahogaba la reacción. Para mantener 200 MW se extrajeron casi todas las barras, y la potencia quedó concentrada en la parte baja. Desde la sala de control apenas se notaba.', foto: 'sala',
    r: [{ p: [7, 29, 0], t: 'Tapa, esquema «Е»', d: '17 m × 3 m' }, { p: [5, 20.9, 0], t: 'Aquí está la potencia' }, { p: [-4.7, 25.6, 0], t: 'Canal de una barra', d: 'agua, y debajo grafito' }] },
  { id: 'az5', alto: 420, cam: [0, 24.2, 24], ve: [0, 23.4, 0], reloj: q => hora(33 + 10.4 * q), est: { corte: 0, agua: 1, sim: [33, 43.4] }, medidores: true,
    h: 'AZ-5', p: 'El botón de parada baja todas las barras a la vez. Desliza despacio: el grafito desplaza el agua del fondo antes de que llegue el absorbente. Donde estaba la potencia, aumenta.' },
  { id: 'explosion', alto: 420, cam: [-128, 66, 136], ve: [4, 50, -12], reloj: q => q < .08 ? '01:23:47' : '01:23:' + (48 + Math.floor(q * 9)), est: { corte: 130, te: [0, 8], humo: [0, 1], sim: 43.4 },
    h: 'La tapa sale volando', p: 'El vapor revienta los canales y levanta la tapa. Dos o tres segundos después llega una segunda explosión, mayor. El orden está documentado; las trayectorias que ves son una recreación.' },
  { id: 'ruinas', alto: 200, cam: [-140, 118, 112], ve: [0, 30, -14], reloj: '26 abr · amanece', est: { corte: 130, te: 8, humo: .85, dia: 1 },
    h: 'Lo que vieron al amanecer', p: 'El lado norte se había derrumbado sobre las bombas. El grafito del núcleo estaba en los tejados. El incendio del reactor siguió unos diez días.', foto: 'aerea',
    r: [{ p: [-40, 22, 0], t: 'Bombas del lado norte', d: 'sala 402/4, sepultadas' }, { p: [0, 40, 0], t: 'Foso del reactor', d: 'abierto al cielo' }, { p: [66, 32, 6], t: 'Tejado perforado' }] },
  { id: 'tapa', alto: 180, cam: [-7, 42, 60], ve: [0, 28, 0], reloj: '26 abr', est: { corte: 0, te: 8, humo: .35, dia: .5, corio: .03 },
    h: 'La tapa, de pie en su propio foso', p: 'La placa de 17 metros volvió a caer y quedó encajada casi vertical, a unos 15° de la plomada. Sigue así, sostenida por escombros. Debajo ya no hay núcleo.', foto: 'maqueta',
    r: [{ p: [-1, 40, 0], t: 'Tapa «E»', d: 'a 15° de la vertical' }, { p: [-6.5, 13.8, 0], t: 'Base «ОР»', d: 'hundida 3,85 m' }] },
  { id: 'corio', alto: 460, cam: [9, 11.5, 31], ve: [8.5, 7.2, -3], reloj: q => `Día ${1 + Math.floor(q * 9.9)}`, est: { corte: 0, te: 8, humo: .1, corio: [.05, .84], calor: 1, dia: 0 },
    h: 'El combustible se vuelve lava', p: 'Uranio, circonio, arena y hormigón se funden juntos por encima de 1.600 °C. La mezcla atraviesa la base del reactor y se reparte en tres corrientes.',
    r: [{ p: [3, 11.4, -5], t: 'Sala 305/2', d: 'cota +9 · donde se forma', q: .08 }, { p: [16.6, 10.6, -6], t: 'Corriente horizontal', d: 'por la brecha a la sala 304/3', q: .5 }, { p: [4.6, 7.4, -3], t: 'Gran corriente vertical', d: 'sala 210/7, cota +6', q: .46 }, { p: [-3.4, 7, -3], t: 'Pequeña corriente', d: 'sala 210/6', q: .5 }, { p: [3.4, .4, -2], t: 'Fondo de las piscinas', d: 'sala 012/7, cota 0', q: .95 }] },
  { id: 'pata', alto: 260, cam: [22.3, 7.75, -16.2], ve: [22.95, 6.75, -21], reloj: 'dic 1986', est: { corte: 0, te: 8, corio: [.86, 1], calor: [.9, .02], linterna: 1 },
    h: 'La Pata de Elefante', p: 'Al final de una de las corrientes, en el pasillo 217/2, el corio goteó y se endureció en pliegues. Cuando la fotografiaron, unos minutos a su lado bastaban para una dosis mortal.', foto: 'pata',
    r: [{ p: [23, 7.4, -21], t: '80–100 Gy por hora', d: 'medidos en 1986', q: .55 }] },
  { id: 'inventario', alto: 210, cam: [10, 16, 70], ve: [11, 15, 0], reloj: 'Inventario', est: { corte: 0, te: 8, corio: 1, calor: .22, humo: 0, dia: .3 },
    h: 'Dónde quedó el uranio', p: 'Había unas 190 toneladas en el reactor. Estas son estimaciones, con márgenes grandes: a muchas salas nadie ha podido entrar.',
    r: [{ p: [-10, 40.5, 0], t: '60–70 t', d: 'fragmentos, sala central' }, { p: [2, 11, -4], t: '75 t', d: 'sala 305/2 y foso' }, { p: [20, 9.6, -5], t: '11 ± 5 t', d: '304/3, Pata de Elefante y otras' }, { p: [4.6, 7, -2], t: '25 ± 11 t', d: 'corredor de vapor' }, { p: [-12, 3.6, 0], t: '8 ± 3 t', d: 'piscina superior' }, { p: [3, .2, 0], t: '1,5 ± 0,7 t', d: 'piscina inferior' }] },
  { id: 'sarcofago', alto: 190, cam: [-132, 78, 140], ve: [0, 32, -8], reloj: 'nov 1986', est: { corte: 130, te: 8, corio: 1, calor: 0, sarc: 1, dia: 1 },
    h: 'Taparlo en 206 días', p: 'El sarcófago se levantó con más de 400.000 m³ de hormigón y 7.300 toneladas de acero. En buena parte se apoya sobre las propias ruinas.', foto: 'sarcofago',
    r: [{ p: [-52, 38, 0], t: 'Muro en cascada', d: 'cubre el lado norte' }, { p: [0, 66, 0], t: 'Techo de tubos de acero' }] },
  { id: 'arco', alto: 190, cam: [-205, 92, 268], ve: [22, 42, 0], reloj: 'nov 2016', est: { corte: 130, te: 8, corio: 1, calor: 0, sarc: 1, arco: [0, 1], dia: 1, sinChimenea: 1 },
    h: 'Un arco sobre todo lo anterior', p: 'Mide 108 metros de alto y pesa 31.000 toneladas. Se montó al lado y se deslizó hasta aquí durante 15 días. Dentro, el combustible sigue donde lo has visto.', foto: 'arco' }
];

