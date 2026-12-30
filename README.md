# Chernóbil por dentro

**[Abrir la web](https://pushkin504.github.io/chernobil-por-dentro/)**

Recorrido 3D por la Unidad 4: el edificio intacto, la explosión, las ruinas y el corio. No necesita instalación: abre `index.html`. Las fotos se cargan de Wikimedia Commons y necesitan conexión.

| Archivo | Contenido |
|---|---|
| `index.html`, `src/guion.js` | Recorrido: textos, cámaras, rótulos, fotos y puntos de interés |
| `src/edificio.js` | Edificio intacto y reactor, medidos sobre las secciones de GRS-121 |
| `src/equipos.js` | Catálogo de equipos y salas: nombre, sala, datos y vista |
| `src/mando.js` | Sala de control n.º 4 |
| `src/ruinas.js` | Explosión, escombros, corio, sarcófago y arco |
| `src/mundo.js`, `src/base.js` | Motor compartido: luces, materiales y efectos |
| `src/main.js` | Recorrido y modo libre |
| `juego.html`, `src/juego.js` | Juego «A los mandos» |
| `js/planta.js`, `js/misiones.js` | Reactor en tiempo real y misiones |
| `laboratorio.html`, `js/app.js` | Simulador, gráficas y registros |
| `js/fisica.js`, `js/datos.js` | Modelo del núcleo y datos históricos |

Tras cambiar algo en `src/`, `js/fisica.js`, `js/planta.js` o `js/misiones.js`: `npm install` (solo la primera vez) y `npm run construir`. Pruebas: `npm test`.

## De dónde sale el edificio

- Medidas: secciones A-A' y B-B' del [informe GRS-121](https://www.grs.de/sites/default/files/2024-03/GRS_121_eng_0.pdf) (fig. 1-8). La escala se fija con las cotas +71,5 y +35,5, y cuadra con los 21 m de luz de la máquina de recarga.
- Nombres y números de sala: [IBRAE](http://www.ibrae.ac.ru/contents/201/), fig. 2.10 y 2.16. Rejilla de 6 m, reactor en el eje 47 y fila Л.
- Recinto y Unidades 1 y 2: plano de situación de GRS-121 (fig. 1-3), simplificado.
- Sala de control, bombas y turbinas: [plano de la planta +10/+12,5](https://carlwillis.wordpress.com/wp-content/uploads/2011/08/chnpp_phase_ii_map_raw2.jpg) publicado por Carl Willis a partir de un documento de seguridad de la central. Los 126 m entre el reactor (eje 47) y el final de la nave (eje 68) coinciden con el modelo.
- Pata de Elefante: 2 m al norte de la fila Е y 3 m al este del eje 44 (Wikipedia).
- Equipos: [atomas.ru](http://atomas.ru/rbmk/) y Wikipedia (RBMK).

## Pendiente de contrastar

- Posición exacta de las turbinas 7 y 8 a lo largo de la nave (el plano solo dibuja la 6; se han colocado con la misma separación).
- Interior del bloque САОР: no aparece en los planos consultados.
- Leer INSAG-7 completo (anexos I y II). Hasta ahora solo se han consultado extractos.
- Encontrar otra copia de Karpan y de los datos de accidont.ru (el sitio está caído).
- Temperatura real del agua a la entrada del núcleo entre las 01:22 y las 01:23:40: es el dato que decide el escenario sin AZ-5.
- Perfil vertical de potencia medido (gráfica SFKRE).
