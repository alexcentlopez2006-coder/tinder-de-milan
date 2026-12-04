# Efecto "brasas de fogata" en el partido

> Para pasárselo a otra sesión de Claude Code y montar el mismo efecto en la app de otro equipo.
> De dónde sale: app del Tinder de Milán, en `index.html` de <https://github.com/alexcentlopez2006-coder/tinder-de-milan>.

## Qué es

- Unas chispitas (brasas) **doradas** que **suben** desde abajo de la tarjeta del partido.
  Se **mecen** a los lados, **parpadean** como brasas y se van **apagando y encogiendo** al subir.
- Una de cada cinco es más apagada, como **ceniza**, para que no sean todas iguales.
- Abajo de la tarjeta hay un **resplandor** muy suave, entre naranja y rojo, que "respira", como el de una fogata.
- Las brasas van **por detrás del texto** (marcador, nombres y goleadores), así que no molestan para leer.
- Solo con CSS y un poco de JavaScript para colocarlas: **sin imágenes ni librerías**.
- Si el móvil tiene activado **"reducir movimiento"**, no se muestran.

## Dónde está puesto

**Solo en NUESTRO partido**, para que destaque. Los partidos de otros equipos no llevan brasas.

1. **Partidos → lista de la jornada:** en la tarjeta de nuestro partido (la resaltada).
   Lleva 16 brasas que suben entre 90 y 170 px.
2. **Ficha del partido** (al pulsar nuestro partido): en el **marcador** de arriba.
   Lleva 20 brasas que suben entre 70 y 140 px, y el borde del marcador se pone dorado.

Se probó también en la tarjeta de "Próximo partido" de Inicio, pero **se quitó**: el usuario lo quería en Partidos.

## Cómo se monta

### 1. JavaScript: genera las brasas con posiciones y tiempos aleatorios

```js
/* Brasas doradas para la tarjeta de nuestro partido */
function embersHtml(n=16, hMin=90, hMax=170){
  const r=(a,b)=>a+Math.random()*(b-a);
  return '<div class="embers" aria-hidden="true">' + Array.from({length:n},(_,i)=>{
    const ash=i%5===0;   // 1 de cada 5 es ceniza
    return `<i class="ember${ash?' ash':''}" style="--x:${r(2,98).toFixed(1)}%;--s:${(ash?r(1.8,3):r(2,4.2)).toFixed(1)}px;--d:${r(3.5,7).toFixed(2)}s;--delay:${(-r(0,7)).toFixed(2)}s;--dx:${r(-26,26).toFixed(0)}px;--h:${r(hMin,hMax).toFixed(0)}px"></i>`;
  }).join('') + '</div>';
}
```

Cada brasa lleva sus propias variables:
- `--x`: dónde nace (horizontal).
- `--s`: tamaño.
- `--d`: duración de la subida.
- `--delay`: retraso **negativo**, para que al cargar ya estén repartidas a media subida y no salgan todas a la vez.
- `--dx`: cuánto se desvía hacia los lados.
- `--h`: cuánto sube. **Ajustarlo a la altura de la tarjeta.**

### 2. Insertarlas como primer hijo de la tarjeta

```js
// lista de la jornada (ours = es nuestro partido)
`<div class="mcard ${ours?'ours':''}" …>${ours?embersHtml():''} …contenido… </div>`

// ficha del partido: marcador
`<div class="board ${ours?'ours':''}">${ours?embersHtml(20,70,140):''} …contenido… </div>`
```

### 3. CSS

```css
/* contenedor: ocupa toda la tarjeta y recorta lo que se sale */
.embers{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}
/* el contenido de la tarjeta por encima de las brasas */
.mcard.ours > :not(.embers), .board.ours > :not(.embers){position:relative}
/* la tarjeta tiene que ser el "marco" de las brasas */
.mcard{position:relative;overflow:hidden}
.board.ours{position:relative;overflow:hidden;border-color:rgba(214,178,106,.55)}

/* resplandor de fogata abajo */
.embers::after{content:"";position:absolute;left:-10%;right:-10%;bottom:-30px;height:80px;
  background:radial-gradient(ellipse at 50% 100%,rgba(255,170,60,.22),rgba(203,10,18,.10) 45%,transparent 70%);
  animation:glow 3.2s ease-in-out infinite alternate}

/* cada brasa: centro casi blanco → dorado → transparente, con halo */
.ember{position:absolute;bottom:-12px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;
  background:radial-gradient(circle,#fff6d6 0 18%,#f6d27a 40%,#d6a03c 65%,rgba(214,120,40,0) 72%);
  box-shadow:0 0 6px 1px rgba(246,190,90,.75),0 0 14px 3px rgba(214,140,50,.35);
  opacity:0;animation:rise var(--d) linear var(--delay) infinite, flick calc(var(--d)/6) ease-in-out var(--delay) infinite alternate}
/* ceniza: más apagada */
.ember.ash{background:radial-gradient(circle,#e9cf8a 0 30%,rgba(154,112,54,.6) 60%,transparent 72%);box-shadow:0 0 4px rgba(214,178,106,.4)}

@keyframes rise{
  0%  {transform:translate(0,0) scale(1);opacity:0}
  8%  {opacity:1}
  35% {transform:translate(calc(var(--dx)*.6),calc(var(--h)*-.35)) scale(.95)}
  60% {transform:translate(calc(var(--dx)*-.4),calc(var(--h)*-.6)) scale(.8);opacity:.9}
  100%{transform:translate(var(--dx),calc(var(--h)*-1)) scale(.3);opacity:0}}
@keyframes flick{0%{filter:brightness(1)}50%{filter:brightness(1.6)}100%{filter:brightness(.7)}}
@keyframes glow{from{opacity:.55}to{opacity:1}}

@media (prefers-reduced-motion:reduce){.embers{display:none}}
```

## Cosas a tener en cuenta (fallos que ya pasaron)

- **La subida tiene que ir en píxeles (`--h`), no en `%`.** En `transform`, un `translateY(-35%)` es el 35 % del tamaño
  de la propia brasa (unos 3 px), no de la tarjeta, y no se mueve casi nada.
- Si la tarjeta ya tiene una regla tipo `.tarjeta > *{position:relative}`, hay que **excluir** `.embers`.
  Si no, deja de ser `absolute` y ocupa sitio.
- Las brasas tienen que ser el **primer hijo**: así el contenido, que va después y con `position:relative`, queda por encima.
- En la app del otro equipo, **adaptar los colores** a los de su escudo: el dorado del centro, el halo y el resplandor.
  Si el estilo del club va con humo (como en el Hookah), se pueden combinar o sustituir.
- **Para enseñárselo al usuario antes de subirlo:** grabar un vídeo con Playwright (`recordVideo`), pasarlo a MP4 con
  `ffmpeg` (H.264, `yuv420p`) para que se vea en el iPhone, y mandarlo. Una captura fija no deja ver la animación.
- Subir **`APP_VERSION`** en cada cambio para que la app instalada se actualice sola.

## Se puede ajustar

- **Cantidad:** el primer número de `embersHtml(n, …)`.
- **Altura de subida:** `hMin` y `hMax`.
- **Tamaño:** `--s`. **Velocidad:** `--d`. **Balanceo:** `--dx`.
- **Más brillo:** subir la opacidad de los `rgba` del `box-shadow` y del resplandor.
