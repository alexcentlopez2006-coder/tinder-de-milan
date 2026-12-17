# App de equipo de fútbol 7: especificación

> Documento para empezar la app de **otro equipo** en una sesión nueva de Claude Code.
> Explica **qué tiene que hacer la app** y **cómo se montaron** las del Tinder de Milán y Al Hookah Billelam.
> Lo propio de cada equipo (nombre, escudo, colores, decoración, jugadores y calendario)
> lo aporta el usuario.
>
> Referencias completas (en `index.html` está toda la app):
> - <https://github.com/alexcentlopez2006-coder/tinder-de-milan> (la primera).
> - <https://github.com/alexcentlopez2006-coder/Hooka-fc> (la segunda, **con todo lo nuevo**: MVP, robot de la liga,
>   cuentas atrás, generador de reglas…). Si hay dudas, **copiar de esta**.
>
> **Novedades de la versión 2** (marcadas con 🆕): MVP de la jornada (§14), comprobación de resultados con la web
> de la liga (§15), cuenta atrás en la convocatoria, máximo y día de apertura configurables, desempate por
> enfrentamiento directo, tarjeta de temporada, generador de reglas, mensajes para el equipo (§16) y lecciones
> aprendidas (§17).
>
> **Novedades de la versión 3** (marcadas con 🔔): **avisos al móvil** (§18), **perfil Admin** para el dueño de la app (§19),
> **efecto de brasas** en los partidos (§20) y más lecciones aprendidas (§17). Hechas en el Tinder de Milán.
>
> **Novedades de la versión 4** (marcadas con ⏱): avisos **puntuales al minuto** (el robot espera a la hora exacta),
> aviso **"Partido terminado"** solo para los editores, aviso **"Resultados de la jornada"** para todos al subir los
> resultados, **mensajes personalizados** a mano, cómo **ver o reiniciar el código** de un jugador (§4) y más lecciones (§17).

---

## 1. Qué es

- Una **app web** en **un solo archivo** `index.html` (HTML, CSS y JavaScript), sin frameworks ni compilación.
- Se publica gratis en **GitHub Pages** y se instala en el móvil con **"Añadir a pantalla de inicio"**.
- Los datos compartidos (convocatorias, códigos, resultados y estadísticas) se guardan en **Firebase**
  (Firestore + Authentication), con el plan gratuito **Spark**.
- Diseñada para **móvil**, en español.

## 2. Estructura de pantallas

**Barra de navegación fija abajo** con 3 pestañas: **Inicio** (casa), **Partidos** (balón) y **Plantilla** (camiseta).
La pestaña activa solo cambia de color: sin recuadro ni fondo.

**Cabecera:** escudo, nombre del equipo, el lema y, a la derecha, el **icono de iniciar sesión**.
Ese icono muestra un muñequito si no hay sesión y el **dorsal** del jugador si la hay.

### 2.1 Inicio
1. **Próximo partido:** estilo cartel, con nuestro escudo **VS** la camiseta del rival (dibujada en SVG con su color),
   local/visitante, fecha, hora, campo, **cuenta atrás**, y los botones "Cómo llegar" (Google Maps)
   y "A mi calendario" (descarga un `.ics`).
2. 🔔 Justo debajo, a quien ha iniciado sesión y no tiene avisos: banda **"🔔 Activa los avisos"** con botón **Activar** y una ✕ para ocultarla (ver §18).
3. **Convocatoria** (ver §3).
4. 🆕 **Temporada:** puesto en la clasificación, puntos, goles a favor y en contra, y la **racha** de los últimos 5 (V/E/D).
5. **Top goleadores:** top 6 con sus goles. 1º oro, 2º plata y 3º bronce; el resto con el color del club, sin resaltar.
   Si hay empate, comparten puesto. Al pulsar un jugador se abre su ficha.
6. 🆕 **MVP de la jornada**, abajo del todo (ver §14).
7. 🆕 A los **editores** les salen arriba avisos: "Poner resultado", "Poner goleadores" y "Revisar" (si no coincide con la web de la liga).

### 2.2 Partidos
- Dos pestañas arriba: **Partidos** y **Clasificación**.
- **Partidos:** fichas deslizables **J1, J2…** para elegir jornada. Cada jornada muestra todos sus partidos con
  el marcador, o la hora si no se ha jugado. Nuestro partido va resaltado y debajo lleva los goleadores.
  - Por defecto se abre la jornada **recién jugada** (hasta 3 días después) o, si no hay, la **próxima**.
  - Al **pulsar un partido** se abre su ficha: marcador, **goles** (quién marca, cuántos y si fue de penalti)
    y **asistencias**.
- **Clasificación:** se **calcula sola** a partir de los resultados (PJ, G, E, P, DG, Pts; 3 puntos por victoria y 1 por empate).
  Nuestro equipo va **en otro color**, con un fondo muy suave.
  - 🆕 **Desempate como la liga:** a igualdad de puntos, primero el **enfrentamiento directo** entre los empatados
    (puntos, luego diferencia de goles y luego goles a favor en esos partidos); después la DG general y los goles a favor.
    Con esto la tabla del Hookah salió **idéntica** a la de ligasfutbol7madrid.com. **Comparar siempre con una captura de la web.**
- 🆕 Cada partido muestra la **hora real** y el **campo** (VE1, VE2…), y la lista se ordena por hora.
- 🔔 **Efecto en nuestro partido:** en el Tinder, brasas doradas que suben por la tarjeta de nuestro partido y por el marcador de su ficha (ver §20).

### 2.3 Plantilla
- Cuadraditos agrupados por posición (Porteros, Defensas, Medios/Extremos y Delanteros) con dorsal, nombre y posición.
- Al pulsar uno se abre su **ficha**:
  - **Portero:** partidos jugados y porterías a cero.
  - **Jugador de campo:** partidos jugados, goles y asistencias.
- El **capitán** lleva un **brazalete "C"** junto a su nombre en todas partes: plantilla, ficha, convocatoria, login y goles.

## 3. Convocatoria (lo más importante)

- **Máximo de convocados configurable** con `MAX_CONV`, por orden de llegada. 🆕 **Preguntar al usuario**: en el Tinder
  eran 12; en la liga del Hookah se permiten **16**. Si cambia, hay que **regenerar y republicar las reglas**.
- **Se abre un día fijo a las 9:00** de la semana del partido y **se cierra al empezar el partido**.
  🆕 **Preguntar el día**: en el Tinder era el miércoles; en el Hookah, el **martes**. Se cambia en `opensAt()`
  (el número del día: 2 = martes, 3 = miércoles).
  Mientras está cerrada, el botón sale bloqueado con el aviso "Se abre el martes X a las 9:00".
- 🆕 **Cuenta atrás** dentro de la tarjeta: **"Se abre en"** (días/horas/min/seg, en dorado) y, al llegar la hora,
  cambia sola a **"Se cierra en"** (en verde) hasta que empieza el partido. No hace falta recargar.
- Un **botón grande "Me apunto"** y otro **"No puedo ir"**. Al apuntarte apareces **directamente** en la lista
  de convocados, que ve todo el equipo en directo.
- **Lista de convocados:** solo los apuntados, numerados del 1 al máximo en orden de llegada, y las plazas que quedan como "Plaza libre".
  Debajo, en una línea: "No pueden (n): …". Los que no han respondido no salen.
- Con la convocatoria **llena**, el botón "Me apunto" se bloquea. Si alguien se **desapunta**, la plaza queda libre.
- Pulsar "Me apunto" estando ya apuntado **no te desapunta**. Cada botón hace exactamente lo que dice.
- Si pulsas "Me apunto" **sin haber iniciado sesión**, se abre el login y, al entrar, quedas apuntado.
- Con `?prueba` en la URL aparece el botón "Simular convocatoria abierta", para probar. **No pasárselo al equipo.**

## 4. Inicio de sesión de cada jugador

- **Tarjeta centrada** "Iniciar sesión": campo **Jugador** (al pulsarlo se despliega la lista con dorsales)
  y debajo el campo **Código**.
- **La primera vez**, el código que pone el jugador se queda como **su contraseña para siempre**.
  Se pide **dos veces** para evitar erratas. Son números de 3 a 6 cifras.
- **Las veces siguientes** solo se pone el código. Si falla, sale "Código incorrecto"
  y debajo "¿No te acuerdas? Escribe al admin".
- La sesión **se mantiene** en el móvil. Pulsando el icono se ve el perfil, 🔔 el estado de los **avisos** (Activar / Desactivar) y el botón "Cerrar sesión".
- 🔔 En la lista de jugadores, el perfil **⚙ Admin** va **al final** (ver §19).
- Cómo funciona por dentro: es una cuenta de Firebase Auth con correo y contraseña.
  - El correo es `<id>@jugadores.<dominio-inventado>.app` (no se envía ningún correo).
  - La contraseña es `<prefijo>-<código>` (`tdm-` en el Tinder, `ahb-` en el Hookah), porque Firebase pide al menos 6 caracteres.
  - El `id` se saca del nombre sin tildes, en minúsculas y con guiones (`slug`).
- **Los códigos se guardan** en Firestore (`codigos/<id>`). **Nadie los puede leer desde la app**; solo el admin desde la consola.
  En `registrados/<id>` se marca quién ya tiene código, para saber si es su primera vez.
- **Aviso al equipo:** que cada uno cree su código pronto, para que nadie entre antes con su nombre.
- **Reiniciar un código:** borrar al usuario en *Authentication → Users* y los documentos `codigos/<id>` y `registrados/<id>`.
- ⏱ **Ver el código de un jugador que lo ha olvidado** (lo hace el admin desde el móvil): darle el **enlace directo**
  `https://console.firebase.google.com/project/<proyecto>/firestore/databases/-default-/data/~2Fcodigos~2F<id>`.
  En el móvil, pulsar la colección `codigos` abre el primer documento y oculta los demás: por eso mejor el enlace.
  El valor sale cortado: girar el móvil o pulsar el lápiz solo para leer y **Cancelar**. Avisar de **no tocar lápices ni papeleras**.
  Si el usuario teme haber borrado algo, comprobarlo leyendo por REST las colecciones públicas (sin escribir nada).

## 5. Capitanes / editores

- `CAPITAN = '<id>'` lleva el brazalete. `EDITORES = ['<id1>', '<id2>', 'admin']` pueden editar (🔔 el Admin también).
- **Resultados (Partidos → pulsar partido → "Poner resultado"):**
  - Marcador con botones − / +.
  - Por cada gol nuestro: **goleador**, **asistencia** (o "sin asistencia") y la casilla **Penalti**.
    Un penalti o un gol en propia no llevan asistencia, y nadie se asiste a sí mismo.
  - En los partidos de **otros equipos** solo se pone el marcador.
  - Opción **Borrar resultado**.
  - En nuestro partido ya jugado y sin resultado, al editor le sale el aviso "Poner resultado".
  - 🆕 Si hay marcador pero faltan goleadores (menos goles apuntados que goles nuestros), sale "Poner goleadores".
  - 🆕 El editor **siempre** puede poner y cambiar el resultado. La web de la liga **solo lo comprueba** (ver §15):
    en el editor sale "Coincide con la web de la liga" o "La web de la liga dice x-y" con un botón **"Usar ese"**.
- **Corregir estadísticas (Plantilla → jugador → "Corregir estadísticas"):** − / + en partidos jugados, goles,
  asistencias y porterías a cero. Se guarda como **ajuste que se suma** (`ajustes/<id>`), así lo automático sigue contando.

## 6. Estadísticas automáticas

Las de cada jugador se calculan así: **base escrita en el código** + **lo que sale de los resultados** + **ajustes de los capitanes**.
- **Goles y asistencias:** salen de los goles apuntados en cada resultado.
- **Partidos jugados:** cuenta si el jugador estaba **apuntado en la convocatoria** de esa jornada y el partido tiene resultado.
- **Porterías a cero:** el rival marcó 0 y el portero estaba convocado.
- 🆕 **MVP:** cuántas veces ha ganado el MVP de la jornada (sale en la ficha y con corona en la plantilla).
- 🆕 Los partidos de **antes de tener la app** no tienen convocatoria, así que no cuentan como jugados:
  los editores lo arreglan con "Corregir estadísticas".
- ⚠️ **Evitar contar doble:** si se meten en la base los goles de un "casillero" que ya incluye una jornada,
  y luego se ponen los goleadores de esa misma jornada, hay que **restarlos de la base**.

## 7. Datos en el código (lo que rellena el usuario)

```js
const US = 'Nombre del equipo';
const VENUE = 'Campo…';  const MAPS = 'https://www.google.com/maps/search/?api=1&query=…';
const T = { NOS: US, ABC: 'Rival 1', … };          // abreviaturas → nombre
const CALENDAR = {                                   // jornada: [fecha, partidos]
  1: ['2026-10-17', [['NOS-ABC','2-2','id1,id2+id3','17:30','VE1'], ['…'], …]],
  // 'LOC-VIS', resultado opcional 'g-g', goleadores nuestros opcionales separados por comas,
  // 🆕 hora 'hh:mm' y campo opcionales.
  // 🆕 Goleador con asistencia: 'goleador+asistente'. Penalti: 'id(p)'. Gol en propia del rival: 'pp'.
  // ⚠️ NO reordenar partidos ya metidos: su posición k es el id en Firebase (resultados/J<n>_<k>).
};
const KIT = { ABC: '#d6383b', … };                    // 🆕 color de la camiseta de cada rival (para dibujarla)
const PLAYERS = [ {n:17, name:'Nombre', pos:'POR', pj:0, cs:0}, {n:4, name:'…', pos:'DEF', pj:0, g:0, a:0}, … ];
// 🔔 Perfil del dueño de la app (no es jugador): ver §19
// {n:0, name:'Admin', pos:'STAFF', staff:true}
const MAX_CONV = 12;  const CAPITAN = 'id';  const EDITORES = ['id1','id2','admin'];
```
- 🆕 Si un partido trae hora, se usa esa. Si no, la hora sale de su **posición en la jornada**
  (el primero a las 09:00, el segundo a las 10:00, etc.).
- 🆕 Comprobar el calendario: que cada jornada tenga todos sus partidos, que no se repitan cruces
  y que los puntos de las jornadas jugadas den la clasificación oficial.
- Si en Firebase hay un resultado, **manda sobre el del calendario**.

## 8. Firebase: colecciones y reglas

| Colección | Contenido | Quién escribe |
|---|---|---|
| `convocatorias/J<n>` | `{si:[ids en orden], no:[ids], actualizado}` | cada jugador, **solo su propio voto** |
| `registrados/<id>` | `{desde}` | el propio jugador, una sola vez |
| `codigos/<id>` | `{codigo, desde}` | el propio jugador, una sola vez; **lectura prohibida** |
| `resultados/J<n>_<k>` | `{hg, ag, goles:[{autor,asist,pen}], por, actualizado}` | solo editores |
| `ajustes/<id>` | `{pj, g, a, cs, por, actualizado}` | solo editores |
| 🆕 `mvp/J<n>` | `{votos: {votante: votado}, actualizado}` | cada jugador, **solo su propio voto**, y no a sí mismo |
| 🔔 `avisos/<id>` | `{subs: {<clave del móvil>: "<suscripción en JSON>"}, actualizado}` | el propio jugador (máx. 5 móviles); **lectura pública** para el robot |

🆕 **Las reglas ya no se escriben a mano:** `node tools/generar-reglas.mjs` las genera en `firestore.rules`
leyendo de `index.html` la plantilla, los editores, `MAX_CONV`, el dominio y el máximo de partidos por jornada.
Para pasárselas al usuario: el enlace *raw* de GitHub de `firestore.rules` en `main`, o pegarlas en el chat
dentro de un bloque de código (en el móvil es lo más cómodo).

Parte añadida para el MVP:

```
    function votoMvpValido(d) {
      return d.keys().hasOnly(['votos','actualizado']) && d.votos is map
        && d.votos[me()] in plantilla() && d.votos[me()] != me();
    }
    match /mvp/{jornada} {
      allow read: if true;
      allow create: if logueado() && jornada.matches('J[0-9]{1,2}') && votoMvpValido(request.resource.data)
        && request.resource.data.votos.keys().hasOnly([me()]);
      allow update: if logueado() && votoMvpValido(request.resource.data)
        && request.resource.data.votos.diff(resource.data.votos).affectedKeys().hasOnly([me()]);
      allow delete: if false;
    }
```

🔔 Partes añadidas en la versión 3 (avisos y Admin):

```
    // el Admin entra y edita, pero no se apunta ni vota el MVP
    function jugador() { return logueado() && me() != 'admin'; }
    // plantilla(): añadir 'admin' · capitan(): añadir 'admin'
    // convocatorias y mvp: usar jugador() en vez de logueado()
    // votoMvpValido: añadir  && d.votos[me()] != 'admin'
    match /avisos/{jugador} {
      allow read: if true;   // el robot los lee sin sesión; sin la clave VAPID privada no sirven para mandar nada
      allow create, update: if logueado() && me() == jugador
        && request.resource.data.keys().hasOnly(['subs','actualizado'])
        && request.resource.data.subs is map && request.resource.data.subs.size() <= 5;
      allow delete: if logueado() && me() == jugador;
    }
```

**Reglas** (`firestore.rules`). Hay que cambiar el **dominio**, la **plantilla** y los **editores**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function me() { return request.auth.token.email.split('@')[0]; }
    function plantilla() { return ['id1','id2','id3' /* … todos los jugadores */]; }
    function logueado() {
      return request.auth != null && request.auth.token.email != null
        && request.auth.token.email.matches('^[a-z0-9-]+@jugadores[.]DOMINIO[.]app$')
        && me() in plantilla();
    }
    function capitan() { return logueado() && me() in ['editor1', 'editor2']; }
    function formaValida(d) {
      return d.keys().hasOnly(['si','no','actualizado']) && d.si is list && d.no is list
        && d.si.size() <= 12 && d.si.toSet().intersection(d.no.toSet()).size() == 0;
    }
    function soloMiVoto(antes, despues) {
      return despues.si.toSet().difference(antes.si.toSet()).hasOnly([me()])
        && antes.si.toSet().difference(despues.si.toSet()).hasOnly([me()])
        && despues.no.toSet().difference(antes.no.toSet()).hasOnly([me()])
        && antes.no.toSet().difference(despues.no.toSet()).hasOnly([me()]);
    }
    function entero(x) { return x is int && x >= -500 && x <= 500; }
    match /convocatorias/{jornada} {
      allow read: if true;
      allow create: if logueado() && jornada.matches('J[0-9]{1,2}') && formaValida(request.resource.data)
        && request.resource.data.si.toSet().union(request.resource.data.no.toSet()).hasOnly([me()]);
      allow update: if logueado() && formaValida(request.resource.data)
        && soloMiVoto(resource.data, request.resource.data);
      allow delete: if false;
    }
    match /registrados/{jugador} {
      allow read: if true;
      allow create: if logueado() && me() == jugador && request.resource.data.keys().hasOnly(['desde']);
      allow update, delete: if false;
    }
    match /codigos/{jugador} {
      allow read: if false;
      allow create: if logueado() && me() == jugador
        && request.resource.data.keys().hasOnly(['codigo','desde'])
        && request.resource.data.codigo is string && request.resource.data.codigo.matches('^[0-9]{3,6}$');
      allow update, delete: if false;
    }
    match /resultados/{partido} {
      allow read: if true;
      allow create, update: if capitan() && partido.matches('J[0-9]{1,2}_[0-5]')
        && request.resource.data.keys().hasOnly(['hg','ag','goles','por','actualizado'])
        && request.resource.data.hg is int && request.resource.data.hg >= 0 && request.resource.data.hg <= 30
        && request.resource.data.ag is int && request.resource.data.ag >= 0 && request.resource.data.ag <= 30
        && request.resource.data.goles is list && request.resource.data.goles.size() <= 30
        && request.resource.data.por == me();
      allow delete: if capitan();
    }
    match /ajustes/{jugador} {
      allow read: if true;
      allow create, update: if capitan() && jugador in plantilla()
        && request.resource.data.keys().hasOnly(['pj','g','a','cs','por','actualizado'])
        && entero(request.resource.data.pj) && entero(request.resource.data.g)
        && entero(request.resource.data.a) && entero(request.resource.data.cs)
        && request.resource.data.por == me();
      allow delete: if capitan();
    }
    match /{document=**} { allow read, write: if false; }
  }
}
```
- Si la liga tiene **más de 6 partidos por jornada**, hay que cambiar `_[0-5]` en las reglas (el generador ya lo hace solo:
  en el Hookah son 8, `_[0-7]`).
- Si entra un **jugador nuevo**, cambian los **editores** o cambia **`MAX_CONV`**, hay que regenerar las reglas y **volver a publicarlas**.
  Avisar siempre al usuario cuando haga falta, y cuando **no** haga falta también.

## 9. Puesta en marcha (el usuario hace esto desde el móvil, con guía paso a paso)

1. En **console.firebase.google.com**, crear un proyecto. Google Analytics no hace falta; si lo pide, ubicación España.
2. **Bases de datos y almacenamiento → Firestore Database → Crear base de datos**, en `europe-southwest1 (Madrid)`
   y **modo de producción**. Si pregunta por copias de seguridad, no activarlas.
3. Pestaña **Reglas**: borrar todo, pegar `firestore.rules` y **Publicar**.
   En el móvil el historial tapa el editor; hay que pulsar en la versión o activar la vista de ordenador.
   Para copiar, lo más fácil es pasar el enlace *raw* de GitHub.
4. **Seguridad → Authentication → Comenzar → Correo electrónico/contraseña → Habilitar**.
   Dejar el registro activado, porque cada jugador crea su código.
5. **Configuración del proyecto → General → Tus apps → `</>`**, registrar la app (sin Hosting) y copiar
   `firebaseConfig` a `firebase-config.js` como `window.FIREBASE_CONFIG = {…}`. Esos datos no son secretos.
6. **GitHub Pages:** *Settings → Pages → Branch: main / (root) → Save*.
   La URL queda `https://<usuario>.github.io/<repo>/`.
7. Comprobar desde la sesión que funciona:
   - leer `resultados` sin sesión devuelve `{}`;
   - escribir sin sesión da `PERMISSION_DENIED`;
   - el login con una cuenta inexistente da `INVALID_LOGIN_CREDENTIALS`.

Sin `firebase-config.js` relleno, la app funciona en **modo prueba local**: todo se guarda solo en ese móvil.
🆕 En ese modo sale, **abajo del todo de Inicio**, en gris: "Modo prueba local: los datos solo se guardan en este móvil".
Cuando el usuario pega la configuración y se sube, **ese aviso desaparece**: así comprueba que ya va con Firebase.
🆕 Cargar `firebase-config.js?v=<APP_VERSION>` para que el móvil no se quede con la versión vieja.

🆕 Lo que mejor funcionó para guiar al usuario: **un paso cada vez**, pidiéndole captura al terminar cada uno.
El `firebaseConfig` mejor que lo **copie y pegue** en el chat (en la captura sale cortado por la derecha).

## 10. Icono y "app" en el móvil

- `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `favicon.png` y `manifest.webmanifest`
  con `display: standalone`. El icono es el **escudo** sobre el color de fondo.
- **⚠️ El icono de la pantalla de inicio del iPhone se queda con la versión vieja en caché.** Por eso:
  - `APP_VERSION` en el código. Al abrir (y al volver a la app), se descarga el `index.html` con `no-store`.
    Si la versión es otra, se recarga con `?v=<versión>`.
  - **Subir `APP_VERSION` en cada cambio.**
  - Si alguien instaló el icono antes de tener la autoactualización, tiene que **borrarlo y volver a añadirlo** una vez.
- 🔔 Hay un `sw.js` (service worker) **solo para recibir avisos**: **no guarda caché**, para no estropear la autoactualización.

## 11. Cómo probar sin romper nada

- **No probar NUNCA contra el Firebase real.** Si se crean cuentas de prueba, se le "roba" el perfil a los jugadores.
  🆕 Lo único seguro contra el real: **leer** sin sesión (`resultados`, `mvp` devuelven `{}`) y comprobar que leer
  `codigos/<id>` da `PERMISSION_DENIED`. Nada de escribir ni de iniciar sesión.
- **Reglas:** emulador de Firestore (`firebase-tools`, `@firebase/rules-unit-testing`) con pruebas de que cada uno solo cambia su voto,
  que no se pasa de 12, que los códigos no se leen, que solo los editores ponen resultados y ajustes, etc.
- **App completa:** Playwright + emuladores de Firestore y Auth. Se sirve un `firebase-config.js` falso con `projectId: 'demo-…'`
  y `window.FIREBASE_EMULATOR = true`, y se bloquean las peticiones a `googleapis.com`.
  El SDK de Firebase tiene que ser de la **misma versión** que carga la app (10.12.2).
- **Modo local:** una copia con `firebase-config.js` vacío.

## 12. Diseño (lo decide el usuario; esto es lo que se hizo en el Tinder de Milán)

- Colores **sacados del escudo y la equipación**. Fondo casi negro con textura de tejido, texto en el color del club
  y un **dorado** con degradado para lo seleccionado o destacado.
- Letras: **Bebas Neue** para los títulos y **Barlow** para el texto.
- Adornos inspirados en la camiseta: bandas de laurel como los puños de las mangas, brochazo, ribete lateral y corona de laurel en la ficha.
  **Sin logos de marcas**.
- El usuario pidió **no copiar** el diseño de otra app de otro equipo: inspirarse solo en las funciones.

🆕 **Lo que se hizo en Al Hookah Billelam** (equipo de la cachimba):
- Lema bajo el nombre: "AKA: los penúltimos". **Preguntar el lema** al usuario.
- Letras **Oswald** (títulos) y **Barlow** (texto). Escudo dorado con almenas; banda de almenas bajo la cabecera.
- **Humo de cachimba:** humo animado subiendo detrás del escudo de la cabecera y, en las tarjetas de Próximo partido,
  Convocatoria y MVP, **volutas de humo** (SVG con trazos difuminados) que se mueven despacio y nubecillas que suben.
  Suave, para que adorne sin molestar. Se desactiva con `prefers-reduced-motion`.
- **Camisetas en SVG**: la nuestra por la espalda con dorsal y apellido (ficha y MVP) y la del rival con su color.
  ⚠️ Sobre fondo oscuro una camiseta oscura no se ve: ponerle **borde claro, sombra y un foco detrás**.
- El **confeti** al apuntarse **no gustó**: se quitó. Mejor un destello suave en el botón.

## 13. Extra: post de Instagram (1080×1080)

HTML aparte con el mismo estilo, que se convierte en imagen con Playwright.
- Foto del equipo grande, con zoom y fundida con el fondo, **sin cabecera**.
- Abajo, sencillo: etiqueta **VICTORIA / EMPATE / DERROTA**, la línea "Nosotros **5–2** Rival" y los goleadores ("⚽ Cito 2 · Cote 1 …").
- Banda de laurel al final.

## 14. 🆕 MVP de la jornada

- Tarjeta **"MVP"** con corona, **abajo del todo de Inicio**.
- **Cuándo se vota:** se abre al **terminar** nuestro partido (hora de inicio + `DURACION_MIN`, 60 min) y dura
  **solo 24 horas** (`MVP_HORAS = 24`). El usuario lo pidió así expresamente.
- **Cuenta atrás:** antes de abrirse, **"Se abre en"** (dorado); abierta, **"Se cierra en"** (dorado más vivo).
  Al llegar a cero la tarjeta cambia sola.
- **Quién vota:** cualquier jugador con sesión. **A quién:** a los convocados de ese partido (si hay al menos 2;
  si no, a toda la plantilla). Cuadrícula de camisetas con dorsal; el voto elegido se marca en dorado.
  **No te puedes votar a ti mismo.** Puedes **cambiar el voto** mientras esté abierta.
- **Resultado:** al cerrar, sale el ganador con su camiseta y una corona: "MVP · Jornada N · vs Rival · x de y votos".
  Si hay empate, salen todos los empatados. Se queda ahí hasta que se abre la siguiente votación.
- El ganador lleva una **corona** en la plantilla y en su ficha sale el contador **MVP**.
- Sin sesión: "Inicia sesión para votar". Con `?prueba` en la URL: botón "Simular votación MVP abierta".
- Datos: `mvp/J<n>` = `{votos: {votante: votado}}`, escrito con `set(..., {merge: true})`. Reglas en §8.

## 15. 🆕 Comprobar resultados con la web de la liga (robot de GitHub Actions)

- **La web de la liga no se puede leer desde el navegador del móvil** (no permite CORS y es `http`), ni desde la sesión
  de Claude (está bloqueada). Por eso hay un **robot de GitHub Actions**: `.github/workflows/liga.yml` + `tools/actualizar-liga.mjs`.
- El usuario tiene que **autorizar** que se añada el workflow al repo.
- Lee la página de **situación** del campeonato (en ligasfutbol7madrid.com:
  `mod/soccer/situation.aspx?itm=<id>`), que trae la jornada actual y la anterior con marcadores.
  Pedir al usuario **el enlace exacto** de su liga.
- Separa por `>Jornada N<`, saca local, visitante y marcador de cada fila y **traduce los nombres** de la web a las
  abreviaturas de la app (diccionario `EQUIPOS` normalizado; ojo, la web a veces usa otro nombre, p. ej. "PAKETINAIKOS DERRADRIFT").
- Guarda `liga/resultados.json` (`{"J5:LOC-VIS": [3, 1], …}`) en una **rama aparte sin historia, `liga-datos`**,
  para no ensuciar `main`. Solo hace commit si algo cambia. La app lo lee de
  `https://raw.githubusercontent.com/<usuario>/<repo>/liga-datos/liga/resultados.json` al abrir, cada 10 minutos y al volver a la app.
- Horario del robot: cada hora los días de partido por la tarde-noche, cada 2 horas los días siguientes y una vez al día entre semana.
- **Importante (lo pidió el usuario):** los **editores siguen poniendo el resultado**. El robot **solo comprueba**:
  - Coincide: "✅ Comprobado con la web de la liga" en la ficha del partido.
  - No coincide: aviso rojo "⚠ No coincide con la web de la liga (x-y)" en la lista, en la ficha y un aviso "Revisar" para los editores;
    en el editor, botón "Usar ese".
  - Si nadie ha puesto resultado, se usa el de la web para que la clasificación esté al día (los goleadores los ponen los editores).

## 16. 🆕 Mensajes para mandar al equipo

Al terminar, darle al usuario **dos mensajes listos para pegar en WhatsApp** (con `*negritas*` y emojis), dentro de bloques de código:

1. **Para el grupo:** enlace, cómo entrar la primera vez (elegir **su** nombre y crear código de 3 a 6 números) con el aviso
   **"⚠️ El primero que entra con un nombre se queda ese perfil. Entra solo con el tuyo."**, la convocatoria (día de apertura y máximo),
   qué hay en cada pestaña, el MVP (24 h, no a ti mismo, puedes cambiar el voto), qué hacer si se olvida el código, y
   **cómo añadirla a la pantalla de inicio**:
   - **iPhone:** abrir en **Safari** → botón **Compartir** → **"Añadir a pantalla de inicio"** → **Añadir**.
   - **Android:** abrir en **Chrome** → **⋮** → **"Añadir a pantalla de inicio"** o **"Instalar aplicación"**.
2. **Para los editores:** poner resultado y goleadores (asistencia, penalti, en propia), la comprobación con la web
   y "Usar ese", corregir estadísticas, y que revisen antes de guardar.

Si luego cambia algo (p. ej. el máximo o el día de apertura), darle el **trozo del mensaje corregido**.

🔔⏱ Mensajes que también se usaron: **"Activad los avisos"** (desde el icono de la pantalla de inicio → iniciar sesión → 🔔 Activar →
Permitir; en iPhone solo desde el icono) y, para los editores, **"Poned los goleadores de la J*n*"** (Partidos → J*n* → pulsar el
partido → Editar resultado → Guardar).

## 17. 🆕 Lecciones aprendidas

- **Preguntar al principio:** máximo de convocados, día de apertura, lema, editores, capitán (si no hay, no se pone brazalete),
  posiciones (si no las saben, dejarlas aproximadas y decirlo), apodos ("Javi" = ¿qué Javier?) y el enlace de la web de la liga.
- **Pruebas con Playwright:** usar `timezoneId: 'Europe/Madrid'` (si no, las horas de apertura salen corridas).
  `page.clock.install()` **congela las animaciones CSS**: para ver cómo queda el humo, hacer la captura **sin** reloj falso.
  Guardar las capturas en el scratchpad, **nunca en la carpeta del repo** (si no, acaban como archivos sin seguimiento).
- Desde la sesión no se puede cargar el SDK de Firebase de `gstatic.com` ni la web de la liga: la prueba final con Firebase real
  la hace el usuario desde su móvil (que desaparezca el aviso de modo local, apuntarse y verlo desde otro móvil).
- Subir **`APP_VERSION`** en cada cambio y hacer push a la rama de trabajo **y a `main`** (de `main` sale GitHub Pages).
- 🔔 **Efectos visuales: enseñarlos en vídeo antes de subirlos.** Grabar con Playwright (`recordVideo`), pasar a MP4 con
  `ffmpeg` (H.264, `yuv420p`, para que se vea en el iPhone) y mandarlo. Una captura fija no deja ver la animación.
  Y **preguntar dónde va**: las brasas se hicieron primero en Inicio y el usuario las quería en Partidos.
- 🔔 **Claves secretas** (p. ej. la VAPID privada): nunca escribirlas en el chat. Generarlas en el scratchpad y pasárselas
  al usuario en un **archivo** (`SendUserFile`) con las instrucciones para pegarlas en GitHub → Settings → Secrets.
  Desde la sesión **no se pueden crear secretos de GitHub** (la API de Actions está bloqueada), pero **sí se puede subir un workflow**.
- 🔔 **Probar avisos sin móvil:** el envío se prueba con un "móvil" falso (servidor HTTPS local que descifra el aviso con
  `http_ece`). El service worker se prueba con Chromium **con pantalla virtual** (`xvfb-run`, `headless:false`; en headless
  las notificaciones salen bloqueadas) y `ServiceWorker.deliverPushMessage` por CDP. Ojo: no lanzar el robot con
  `execFileSync` desde el mismo proceso que el servidor falso (se bloquea); usar `execFile`.
- 🔔 Si el dueño de la app **no es jugador**, no puede probar nada que exija sesión: por eso existe el perfil **Admin** (§19).
- ⏱ **No fiarse de la hora del cron de GitHub** para nada que tenga que ser puntual: usar "llegar antes y esperar" (§18).
  Para comprobarlo: `gh api repos/<repo>/commits/main/check-runs?check_name=avisos` (a qué horas ha pasado) y la rama
  `avisos-estado` (`git show FETCH_HEAD:estado.json`, a qué hora salió cada aviso).
- ⏱ **Desde la sesión no se puede ver la clave VAPID privada en el chat** (el sistema lo bloquea, y está bien): pasarla en archivo.
- ⏱ **Nunca probar abriendo la app con el `firebase-config.js` real:** una prueba que inicia sesión crearía cuentas reales y
  "robaría" perfiles. Usar siempre una copia con la configuración vacía o el emulador, y bloquear `googleapis.com` por **hostname**
  (las llamadas al emulador llevan "googleapis.com" en la ruta).
- ⏱ **Al subir resultados de una jornada**, recordar que les llega un aviso a todos. Los goleadores los ponen los editores
  desde la app (les llega el aviso de "Partido terminado").
- ⏱ Si el usuario pregunta si está "para entregar" (trabajo de clase), no prometer nota: preguntar por la rúbrica y ofrecer una memoria.

## 18. 🔔 Avisos al móvil (Web Push)

**Qué avisos y cuándo** (los manda un robot de GitHub Actions; hora de Madrid):

| Aviso | Cuándo | Texto de ejemplo |
|---|---|---|
| 📋 Convocatoria abierta | al abrirse (día y hora de `opensAt`, p. ej. miércoles 9:00) | "J7 vs Rival, domingo 13 a las 14:00. ¡Apúntate! Máximo 12." |
| ⚽ Mañana hay partido | la víspera a las **21:00** | "vs Rival (fuera) a las 14:00 · campo… ¿Te has apuntado?" |
| 👑 Votación MVP abierta | al acabar el partido (inicio + `DURACION_MIN`) | "¿Quién ha sido el mejor contra Rival? Tienes 24 horas." |
| ⏱ Partido terminado (**solo `EDITORES`**) | a la vez que el del MVP | "J7 vs Rival: pon el resultado y los goleadores en la app (Partidos → J7)." |
| ⏱ 📊 Resultados de la J*n* (todos) | al **subir** `index.html` con **todos** los resultados de una jornada de los últimos 7 días | "❌ Derrota: Rival 4-3 Nosotros. Ya están todos los resultados y la clasificación: vais 6º con 11 puntos." |

Al pulsar el aviso se abre la app.

**Piezas:**
- `sw.js`: escucha `push` → `showNotification(title, body, icon)` y `notificationclick` → abre o enfoca la app. **Sin caché.**
- **En la app:** objeto `PUSH` con `state()` (`ok` / `off` / `denied` / `ios-instalar` / `no`), `enable()`, `disable()` y `check()`.
  - `enable()`: exige sesión (si no, abre el login), pide permiso, registra `sw.js`, `pushManager.subscribe({userVisibleOnly:true,
    applicationServerKey: VAPID_PUBLIC})` y guarda la suscripción en `avisos/<id>` con `set(..., {merge:true})`, con la clave = hash del endpoint.
  - `check()`: al cargar y al iniciar sesión, por si ya estaba suscrito (vuelve a guardar la suscripción).
  - Se muestra en la banda de Inicio y en el perfil. Textos según el estado: en iPhone sin instalar, "añade la app a la pantalla de
    inicio y actívalos desde ahí"; bloqueados, "actívalos en los ajustes del navegador".
- **Robot** `tools/avisos.mjs` + `.github/workflows/avisos.yml`:
  - Cron **cada 15 min** (`*/15 * * * *`), `TZ=Europe/Madrid`, `npm install web-push@3.6.7`.
    ⏱ **GitHub NO lo cumple:** en la práctica pasa cada 1-2 h, y las horas en punto son las que más retrasa
    (el primer aviso de las 9:00 salió a las 10:16).
  - Lee el calendario **de `index.html`**: extrae `US`, `VENUE`, `T`, `CALENDAR`, `MAX_CONV` y `EDITORES` y los evalúa con `vm`.
    Si cambian los nombres de esas constantes, hay que tocar el robot.
  - Calcula los avisos. Manda los que ya tocan, hasta **6 h** tarde como mucho, y que no estén ya enviados.
  - ⏱ **Puntualidad: el robot llega antes y espera.** Si en las próximas `ESPERA_MAX_MIN` (170 min) toca un aviso,
    se queda esperando (`setTimeout`) y lo manda **en el minuto exacto**. `timeout-minutes: 200` en el workflow.
    Comprobado en real: víspera a las 21:00:01 y MVP a las 15:00:01. Guarda el estado **tras cada aviso** y el paso
    "Guardar lo enviado" va con `if: always()`, para no repetir si se corta.
  - ⏱ **Avisos con destinatarios:** un evento puede llevar `para: EDITORES`; entonces solo se manda a esos jugadores.
  - ⏱ **Dos modos** (`MODO`): `horario` (cron y manual: convocatoria, víspera, MVP y fin, esperando a la hora) y
    `resultados` (se lanza en cada **push a `main` que cambia `index.html`**: solo los avisos de resultados, sin esperar).
    `concurrency: avisos-${{ github.event_name }}`, para que un push o una prueba a mano no queden en cola detrás de un robot que espera.
  - ⏱ **Aviso de resultados:** una jornada "llega" cuando todos sus partidos tienen resultado en `CALENDAR` y es de los
    últimos 7 días (así no avisa de las viejas). El texto calcula nuestro resultado y el puesto en la clasificación
    (pts, DG, GF), sin los resultados de Firebase. Si la sesión sube una jornada, el aviso sale solo al momento.
  - Lee las suscripciones de Firestore por REST (lectura pública de `avisos`) y las manda con `web-push` (TTL 6 h, `urgency: high`).
  - Guarda lo enviado en `estado.json` en una **rama aparte `avisos-estado`**. Solo hace push si algo cambia.
    ⏱ Antes de guardar **mezcla** con el `estado.json` remoto (puede haber otra ejecución en paralelo), para no perder avisos enviados.
  - Si falta el secreto, termina con error y **no** marca el aviso como enviado.
  - **Aviso de prueba:** *Actions → Avisos al equipo → Run workflow* con el campo `prueba` = id del jugador (p. ej. `admin`) o `todos`.
    Solo manda "🔔 Aviso de prueba" a ese jugador y no toca el estado. Es lo que confirmó que todo funcionaba.
    ⏱ Segundo campo `mensaje`: si se rellena, manda **ese texto** (título "Nombre del equipo") en vez del de prueba.
    Sirve para mensajes personales ("hola guapo, preparado para el partido?"). La sesión de Claude **no puede lanzar el
    workflow**: lo lanza el usuario y luego la sesión puede comprobar el resultado con `gh api .../check-runs`
    (sale ✅; el registro con "Enviados: 1 de 1" lo ve el usuario en la web).
- **Claves VAPID:** se generan con `web-push generateVAPIDKeys()`. La **pública** va en `index.html` (`VAPID_PUBLIC`) y en el workflow.
  La **privada** va en el secreto de GitHub **`VAPID_PRIVATE`**, que **pone el usuario** (ver §17).

**Para el usuario:**
1. Pegar `VAPID_PRIVATE` en GitHub → Settings → Secrets and variables → Actions → New repository secret.
2. Republicar las reglas (colección `avisos`).
3. Activar los avisos en su móvil y lanzar el aviso de prueba.

**Para cada jugador:** iniciar sesión → 🔔 Activar → Permitir.
- **iPhone:** solo desde el icono de la pantalla de inicio, con **iOS 16.4 o posterior**.
- **Android:** también desde Chrome.

**Límites:** ⏱ si GitHub pasa más de ~3 h sin despertar al robot, un aviso puede llegar tarde (hasta 6 h; después se descarta).
Si pasa a menudo, la alternativa es un despertador externo (cron-job.org) que llame a `workflow_dispatch` con un token de GitHub
de permisos mínimos. GitHub **desactiva los cron** de un repo público
tras **60 días sin actividad**. Si un móvil borra el permiso, su suscripción falla (410) y simplemente se salta.

## 19. 🔔 Perfil Admin (el dueño de la app)

El dueño de la app **no era jugador** y no podía probar nada que pidiera sesión (avisos, MVP…). Solución: un perfil especial.
- `{n:0, name:'Admin', pos:'STAFF', staff:true}` en `PLAYERS`. `POS_ONE.STAFF = 'Admin de la app'`.
  - Hay una lista `JUGADORES` (sin staff) para la plantilla, el top goleadores, los goleadores del editor, los candidatos del MVP
    y el total de la convocatoria.
  - `dorsal(p)` muestra **⚙** en vez del número (icono de arriba, login y perfil).
- **Puede:** iniciar sesión (sale el **último** de la lista), activar avisos y **editar** resultados y estadísticas (`EDITORES` incluye `admin`).
- **No puede:** apuntarse (sale "Has entrado como Admin: no te apuntas ni ocupas plaza"), votar el MVP ("Como Admin no votas")
  ni ser votado. **No sale** en la plantilla, en el top ni entre los goleadores.
- **Reglas:** `'admin'` en `plantilla()` y en `capitan()`. Función `jugador()` (= logueado y no admin) para `convocatorias` y `mvp`,
  y en `votoMvpValido` no se puede votar a `'admin'`.
- **Preguntar al principio** si el usuario es jugador. Si no lo es, crear su perfil Admin desde el primer día.

## 20. 🔔 Efectos visuales en los partidos

- **Tinder de Milán: brasas doradas de fogata**, en la tarjeta de **nuestro partido** (Partidos) y en el **marcador de su ficha**.
  Documento completo con el código: <https://raw.githubusercontent.com/alexcentlopez2006-coder/tinder-de-milan/main/EFECTO-BRASAS.md>
  - CSS puro + `embersHtml(n, hMin, hMax)`, que crea `<i class="ember">` con variables aleatorias (`--x`, `--s`, `--d`, `--delay` negativo, `--dx`, `--h`).
  - La subida va en **píxeles (`--h`)**, no en `%`. Las brasas, como **primer hijo** de la tarjeta y con el contenido en `position:relative`.
  - Solo en nuestro partido. Se quita con `prefers-reduced-motion`.
- **Al Hookah Billelam: humo de cachimba** (ver §12).
- **Adaptar el efecto al estilo del equipo** (fuego, humo, chispas, confeti suave…) y a los colores de su escudo. **Preguntar** antes.
