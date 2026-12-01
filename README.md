# Tinder de Milán ⚽

App del equipo de fútbol 7 **Tinder de Milán** — *Il match perfetto*.

- **Inicio**: próximo partido, cuenta atrás y convocatoria (se abre el miércoles a las 9:00 antes de cada partido).
- **Partidos**: resultados por jornada (J1…J22) y clasificación.
- **Plantilla**: jugadores y sus estadísticas.

Para cambiar datos (resultados, jugadores, calendario) edita el bloque `DATOS` al principio del `<script>` en `index.html`.

## Convocatoria compartida (Firebase) y código de cada jugador

Arriba a la derecha hay un icono de **iniciar sesión**: cada jugador elige quién es
y pone su código. **La primera vez, el código que pone se queda como su contraseña
para siempre** (se le pide dos veces para evitar erratas). Luego pulsa **Me apunto**
y aparece en la convocatoria que ve todo el equipo, en directo. Máximo 12.

La seguridad la pone el servidor (`firestore.rules`): solo los 16 de la plantilla,
cada uno solo puede cambiar su propio voto, nunca más de 12 "sí", y nadie puede
leer los códigos desde la app.

### Conectarla (una sola vez, ~10 minutos)

1. Entra en <https://console.firebase.google.com> y pulsa **Crear un proyecto**
   → nombre `tinder-de-milan` (Google Analytics se puede desactivar).
2. **Compilación → Firestore Database → Crear base de datos** → ubicación
   `europe-southwest1 (Madrid)` → **modo de producción**.
3. En Firestore, pestaña **Reglas**: pega el contenido de [`firestore.rules`](firestore.rules)
   y pulsa **Publicar**.
4. **Compilación → Authentication → Comenzar → Correo electrónico/contraseña → Habilitar → Guardar**.
   (No se envía ningún correo: es solo la forma de guardar el código de cada jugador.
   Deja activado el registro, porque cada jugador crea su código la primera vez.)
5. **⚙️ Configuración del proyecto → General → Tus apps → icono web `</>`** → nombre
   `Tinder de Milán` → **Registrar app**. Copia los valores de `firebaseConfig` en
   [`firebase-config.js`](firebase-config.js) (no son secretos).

### Si alguien olvida su código

- **Verlo:** consola de Firebase → **Firestore Database → Datos → `codigos` →** el jugador.
- **Reiniciarlo** (para que elija uno nuevo): borra al jugador en **Authentication → Users**
  (`nombre@jugadores.tinderdemilan.app`) y sus documentos en Firestore `codigos/nombre`
  y `registrados/nombre`. La próxima vez que entre, la app le pedirá crear código.

**Si cambia la plantilla** (`PLAYERS` en `index.html`), hay que actualizar la lista
`plantilla()` de `firestore.rules` y volver a publicarla.

Sin Firebase conectado, la app funciona en **modo prueba**: todo se guarda solo en ese móvil.
