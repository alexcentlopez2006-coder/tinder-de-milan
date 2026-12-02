# App de equipo de fútbol 7: especificación

> Documento para empezar la app de **otro equipo** en una sesión nueva de Claude Code.
> Explica **qué tiene que hacer la app** y **cómo se montó** la del Tinder de Milán.
> Lo propio de cada equipo (nombre, escudo, colores, decoración, jugadores y calendario)
> lo aporta el usuario.
>
> Referencia completa:
> <https://github.com/alexcentlopez2006-coder/tinder-de-milan>. En `index.html` está toda la app.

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
1. **Próximo partido:** rival, local/visitante, fecha, hora, campo, **cuenta atrás**, y los botones
   "Cómo llegar" (Google Maps) y "A mi calendario" (descarga un `.ics`).
2. **Convocatoria** (ver §3).
3. **Top goleadores:** top 6 con sus goles. 1º oro, 2º plata y 3º bronce; el resto con el color del club, sin resaltar.
   Si hay empate, comparten puesto. Al pulsar un jugador se abre su ficha.

### 2.2 Partidos
- Dos pestañas arriba: **Partidos** y **Clasificación**.
- **Partidos:** fichas deslizables **J1, J2…** para elegir jornada. Cada jornada muestra todos sus partidos con
  el marcador, o la hora si no se ha jugado. Nuestro partido va resaltado y debajo lleva los goleadores.
  - Por defecto se abre la jornada **recién jugada** (hasta 3 días después) o, si no hay, la **próxima**.
  - Al **pulsar un partido** se abre su ficha: marcador, **goles** (quién marca, cuántos y si fue de penalti)
    y **asistencias**.
- **Clasificación:** se **calcula sola** a partir de los resultados (PJ, G, E, P, DG, Pts; 3 puntos por victoria y 1 por empate;
  desempate por DG y luego por goles a favor). Nuestro equipo va **en otro color**, con un fondo muy suave.

### 2.3 Plantilla
- Cuadraditos agrupados por posición (Porteros, Defensas, Medios/Extremos y Delanteros) con dorsal, nombre y posición.
- Al pulsar uno se abre su **ficha**:
  - **Portero:** partidos jugados y porterías a cero.
  - **Jugador de campo:** partidos jugados, goles y asistencias.
- El **capitán** lleva un **brazalete "C"** junto a su nombre en todas partes: plantilla, ficha, convocatoria, login y goles.

## 3. Convocatoria (lo más importante)

- **Fútbol 7: máximo 12 convocados por partido**, por orden de llegada.
- **Se abre el miércoles a las 9:00** de la semana del partido y **se cierra al empezar el partido**.
  Mientras está cerrada, el botón sale bloqueado con el aviso "Se abre el miércoles X a las 9:00".
- Un **botón grande "Me apunto"** y otro **"No puedo ir"**. Al apuntarte apareces **directamente** en la lista
  de convocados, que ve todo el equipo en directo.
- **Lista de convocados:** solo los apuntados, numerados del 1 al 12 en orden de llegada, y las plazas que quedan como "Plaza libre".
  Debajo, en una línea: "No pueden (n): …". Los que no han respondido no salen.
- Con **12/12**, el botón "Me apunto" se bloquea. Si alguien se **desapunta**, la plaza queda libre.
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
- La sesión **se mantiene** en el móvil. Pulsando el icono se ve el perfil y el botón "Cerrar sesión".
- Cómo funciona por dentro: es una cuenta de Firebase Auth con correo y contraseña.
  - El correo es `<id>@jugadores.<dominio-inventado>.app` (no se envía ningún correo).
  - La contraseña es `tdm-<código>`, porque Firebase pide al menos 6 caracteres.
  - El `id` se saca del nombre sin tildes, en minúsculas y con guiones (`slug`).
- **Los códigos se guardan** en Firestore (`codigos/<id>`). **Nadie los puede leer desde la app**; solo el admin desde la consola.
  En `registrados/<id>` se marca quién ya tiene código, para saber si es su primera vez.
- **Aviso al equipo:** que cada uno cree su código pronto, para que nadie entre antes con su nombre.
- **Reiniciar un código:** borrar al usuario en *Authentication → Users* y los documentos `codigos/<id>` y `registrados/<id>`.

## 5. Capitanes / editores

- `CAPITAN = '<id>'` lleva el brazalete. `EDITORES = ['<id1>', '<id2>']` pueden editar.
- **Resultados (Partidos → pulsar partido → "Poner resultado"):**
  - Marcador con botones − / +.
  - Por cada gol nuestro: **goleador**, **asistencia** (o "sin asistencia") y la casilla **Penalti**.
    Un penalti o un gol en propia no llevan asistencia, y nadie se asiste a sí mismo.
  - En los partidos de **otros equipos** solo se pone el marcador.
  - Opción **Borrar resultado**.
  - En nuestro partido ya jugado y sin resultado, al editor le sale el aviso "Poner resultado".
- **Corregir estadísticas (Plantilla → jugador → "Corregir estadísticas"):** − / + en partidos jugados, goles,
  asistencias y porterías a cero. Se guarda como **ajuste que se suma** (`ajustes/<id>`), así lo automático sigue contando.

## 6. Estadísticas automáticas

Las de cada jugador se calculan así: **base escrita en el código** + **lo que sale de los resultados** + **ajustes de los capitanes**.
- **Goles y asistencias:** salen de los goles apuntados en cada resultado.
- **Partidos jugados:** cuenta si el jugador estaba **apuntado en la convocatoria** de esa jornada y el partido tiene resultado.
- **Porterías a cero:** el rival marcó 0 y el portero estaba convocado.
- ⚠️ **Evitar contar doble:** si se meten en la base los goles de un "casillero" que ya incluye una jornada,
  y luego se ponen los goleadores de esa misma jornada, hay que **restarlos de la base**.

## 7. Datos en el código (lo que rellena el usuario)

```js
const US = 'Nombre del equipo';
const VENUE = 'Campo…';  const MAPS = 'https://www.google.com/maps/search/?api=1&query=…';
const T = { NOS: US, ABC: 'Rival 1', … };          // abreviaturas → nombre
const CALENDAR = {                                   // jornada: [fecha, partidos en orden horario]
  1: ['2026-10-18', [['ABC-NOS','4-8','autor1,autor1,autor2'], ['…'], …]],
  // 'LOC-VIS', resultado opcional 'g-g', goleadores nuestros opcionales separados por comas
};
const PLAYERS = [ {n:17, name:'Nombre', pos:'POR', pj:0, cs:0}, {n:4, name:'…', pos:'DEF', pj:0, g:0, a:0}, … ];
const MAX_CONV = 12;  const CAPITAN = 'id';  const EDITORES = ['id1','id2'];
```
- La hora de cada partido sale de su **posición en la jornada**: el primero a las 09:00, el segundo a las 10:00, etc.
  Esto hay que **ajustarlo** si la liga tiene otros horarios.
- Si en Firebase hay un resultado, **manda sobre el del calendario**.

## 8. Firebase: colecciones y reglas

| Colección | Contenido | Quién escribe |
|---|---|---|
| `convocatorias/J<n>` | `{si:[ids en orden], no:[ids], actualizado}` | cada jugador, **solo su propio voto** |
| `registrados/<id>` | `{desde}` | el propio jugador, una sola vez |
| `codigos/<id>` | `{codigo, desde}` | el propio jugador, una sola vez; **lectura prohibida** |
| `resultados/J<n>_<k>` | `{hg, ag, goles:[{autor,asist,pen}], por, actualizado}` | solo editores |
| `ajustes/<id>` | `{pj, g, a, cs, por, actualizado}` | solo editores |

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
- Si la liga tiene **más de 6 partidos por jornada**, hay que cambiar `_[0-5]` en las reglas.
- Si entra un **jugador nuevo** o cambian los **editores**, hay que actualizar las reglas y **volver a publicarlas**.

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

## 10. Icono y "app" en el móvil

- `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `favicon.png` y `manifest.webmanifest`
  con `display: standalone`. El icono es el **escudo** sobre el color de fondo.
- **⚠️ El icono de la pantalla de inicio del iPhone se queda con la versión vieja en caché.** Por eso:
  - `APP_VERSION` en el código. Al abrir (y al volver a la app), se descarga el `index.html` con `no-store`.
    Si la versión es otra, se recarga con `?v=<versión>`.
  - **Subir `APP_VERSION` en cada cambio.**
  - Si alguien instaló el icono antes de tener la autoactualización, tiene que **borrarlo y volver a añadirlo** una vez.

## 11. Cómo probar sin romper nada

- **No probar NUNCA contra el Firebase real.** Si se crean cuentas de prueba, se le "roba" el perfil a los jugadores.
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

## 13. Extra: post de Instagram (1080×1080)

HTML aparte con el mismo estilo, que se convierte en imagen con Playwright.
- Foto del equipo grande, con zoom y fundida con el fondo, **sin cabecera**.
- Abajo, sencillo: etiqueta **VICTORIA / EMPATE / DERROTA**, la línea "Nosotros **5–2** Rival" y los goleadores ("⚽ Cito 2 · Cote 1 …").
- Banda de laurel al final.
