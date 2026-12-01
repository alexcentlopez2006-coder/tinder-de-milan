# Tinder de Milán ⚽

App del equipo de fútbol 7 **Tinder de Milán** — *Il match perfetto*.

- **Inicio**: próximo partido, cuenta atrás y convocatoria (se abre el miércoles a las 9:00 antes de cada partido).
- **Partidos**: resultados por jornada (J1…J22) y clasificación.
- **Plantilla**: jugadores y sus estadísticas.

Para cambiar datos (resultados, jugadores, calendario) edita el bloque `DATOS` al principio del `<script>` en `index.html`.

## Convocatoria compartida (Firebase) y PIN de cada jugador

Cada jugador entra con **su nombre + su PIN** y solo puede responder por él mismo
("Voy" / "No puedo"). Los votos se guardan en **Firebase** (gratis) y todo el equipo
ve la misma lista en directo. Máximo 12 convocados.

La seguridad la pone el servidor (`firestore.rules`): hay que haber entrado con PIN,
estar en la plantilla, y **solo se puede cambiar el voto propio**; nunca más de 12 "sí".

### Conectarla (una sola vez, ~10 minutos)

1. Entra en <https://console.firebase.google.com> y pulsa **Crear un proyecto**
   → nombre `tinder-de-milan` (Google Analytics se puede desactivar).
2. **Compilación → Firestore Database → Crear base de datos** → ubicación
   `europe-southwest1 (Madrid)` → **modo de producción**.
3. En Firestore, pestaña **Reglas**: pega el contenido de [`firestore.rules`](firestore.rules)
   y pulsa **Publicar**.
4. **Compilación → Authentication → Comenzar → Correo electrónico/contraseña → Habilitar → Guardar**.
   (No se envía ningún correo: es solo la forma de guardar el PIN de cada jugador.)
5. **⚙️ Configuración del proyecto → General → Tus apps → icono web `</>`** → nombre
   `Tinder de Milán` → **Registrar app**. Copia los valores de `firebaseConfig` en
   [`firebase-config.js`](firebase-config.js) (no son secretos).
6. Abre la web con **`#admin`** al final de la dirección
   (`https://alexcentlopez2006-coder.github.io/tinder-de-milan/#admin`), pon un PIN a cada
   jugador (o pulsa *Rellenar PINs al azar*), pulsa **Crear cuentas** y luego **Copiar lista**
   para pasarle a cada uno el suyo por privado.
7. Recomendado: en **Authentication → Configuración → Acciones del usuario**, desactiva
   **Habilitar la creación (registro)** para que nadie pueda crear cuentas nuevas.
   (Para añadir a un jugador nuevo más adelante, vuelve a activarlo un momento.)

**Cambiar el PIN de alguien:** borra a ese jugador en *Authentication → Users* y vuelve a
crearlo desde `#admin`.

**Si cambia la plantilla** (nombres en `PLAYERS` de `index.html`), hay que actualizar la lista
`plantilla()` de `firestore.rules` y volver a publicarla.

Sin Firebase conectado, la app funciona en **modo prueba** (solo en ese móvil): el PIN de
cada jugador es su dorsal con 3 cifras (p. ej. `007`).
