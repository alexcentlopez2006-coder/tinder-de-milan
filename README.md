# Tinder de Milán ⚽

App del equipo de fútbol 7 **Tinder de Milán** — *Il match perfetto*.

- **Inicio**: próximo partido, cuenta atrás y convocatoria (se abre el miércoles a las 9:00 antes de cada partido).
- **Partidos**: resultados por jornada (J1…J22) y clasificación.
- **Plantilla**: jugadores y sus estadísticas.

Para cambiar datos (resultados, jugadores, calendario) edita el bloque `DATOS` al principio del `<script>` en `index.html`.

## Convocatoria compartida (Firebase)

Los votos de la convocatoria se guardan en **Firebase Firestore** (gratis), así todo
el equipo ve la misma lista en directo. Máximo 12 convocados, controlado también
por las reglas del servidor.

Para conectarla (una sola vez, ~5 minutos):

1. Entra en <https://console.firebase.google.com> con una cuenta de Google y pulsa
   **Crear un proyecto** → nombre `tinder-de-milan` → puedes desactivar Google Analytics.
2. En el menú de la izquierda: **Compilación → Firestore Database → Crear base de datos**.
   Ubicación: `europe-southwest1 (Madrid)` → **Iniciar en modo de producción**.
3. En Firestore, pestaña **Reglas**: borra lo que haya, pega el contenido de
   [`firestore.rules`](firestore.rules) y pulsa **Publicar**.
4. Ve a **⚙️ Configuración del proyecto → General → Tus apps** y pulsa el icono
   web **`</>`**. Ponle de nombre `Tinder de Milán` (sin Firebase Hosting) y pulsa
   **Registrar app**.
5. Te enseñará un bloque `firebaseConfig = { apiKey: ..., projectId: ... }`.
   Copia esos valores en [`firebase-config.js`](firebase-config.js). Esos datos
   no son secretos, es normal que estén en la web.

Cuando está conectada, debajo de la convocatoria aparece un punto verde con
"En directo: todo el equipo ve la misma convocatoria". Si no, pone que los votos
solo se guardan en el móvil.
