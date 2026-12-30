# 🎵 En una nota · Ensalada mixta

Juego local para cantar con amigos, inspirado en el clásico "en una nota".
Suena una canción **tapada** (nadie sabe cuál es), en algún momento se **corta**, y
el equipo que grita **"¡YO!"** primero tiene que seguir cantando **la que sigue**.
Después se **revela** la canción y el grupo decide si la pegó.

> Demo en vivo: <https://enunanota.com.ar>

## ✨ Características

- **Tres secciones**: **Jugar** (inicio, armar partida, partida y resultado), **Ranking** y **Mi cuenta**.
  En el celular van en una barra fija abajo, que se esconde al armar la partida, durante el juego y en
  el resultado; en la compu van arriba, al lado del logo, y las pantallas usan dos columnas (géneros y
  opciones, podio y tu puesto, perfil y preferencias). Con amigos en una pantalla ancha, el marcador va
  en una columna al costado.
- **Inicio**: se elige con amigos o un jugador, **repetir la última** arma la partida anterior en un toque
  (mismos géneros, modo y cantidad) y se ve tu récord con tu puesto en el ranking.
- Letras **Baloo 2** (títulos) y **Nunito** (texto), servidas desde el sitio con `@fontsource-variable`.
- **Movimiento** (`src/motion.js` y las curvas `--ease-*` de `styles.css`, sin librerías): la revelación
  entra en etapas (se levanta el telón, título, artista, imagen), una barra al pie de la tapa marca lo
  que dura el fragmento, el marcador salta al anotar (en Un jugador los puntos vuelan hasta él), hay
  papelitos cuando gana un equipo o sale un récord, el podio del ranking crece desde abajo y los
  selectores deslizan su pastilla. Con "reducir movimiento" activado en el sistema, todo eso solo aparece.

- **16 playlists** con +1000 canciones precargadas (Rock Nacional, Cumbia y Cuarteto,
  Pop/Reggaetón, Internacional, Clásicos, Disney, Fiesta, Rock en Español, Trap/Urbano,
  Baladas, Folklore, Infantiles, Pop Nacional, Boy Bands y Pop 2000s, Cachengue y RKT y
  K-Pop). Se pueden combinar géneros.
- Reproductor **oculto**: la canción suena pero no se ve el título hasta revelarla.
- Los botones de escuchar van **en la tapa**, grandes y a mano del pulgar: antes de sonar toda la tapa
  reproduce, y después "1 segundo más" y "Sin cortar" (en Un jugador, escuchar un segundo más) quedan
  debajo de "¿Quién arriesga?". El fragmento de 1 segundo se corta solo: no hay botón para cortarlo.
- **Cortar / revelar** con control preciso (pausa y reanuda en el segundo exacto).
- Al revelar se muestra la **imagen de la canción** (miniatura del video) debajo del título,
  más un fondo difuminado con la misma imagen. Si no se puede cargar, queda solo el texto.
- Los **nombres de los equipos se recuerdan**: sobreviven a la revancha, al volver al menú
  principal y a recargar la página (los puntos siempre arrancan en cero).
- Puntaje flexible: a **un equipo**, a **todos** o a **nadie** (saltear).
- **Modo un jugador**: en vez de equipos, se escribe el título con autocompletado (todo el catálogo,
  sin importar acentos ni signos) y el juego lo comprueba. Cada intento repite desde el mismo
  punto un segundo más largo (1 s, 2 s… hasta 6) y vale 10, 7, 5, 3, 2 o 1 punto; errar cuenta
  como un intento. Se guarda el récord por cantidad de canciones y la imagen final muestra un
  cuadrito por canción (🟩 1 s, 🟨 2–3 s, 🟧 4–6 s, ⬛ no salió), que también va en el texto al
  compartir. El modo elegido se recuerda.
- **Cuentas con Google y ranking** (opcional): entrando con Google, cada partida de un
  jugador se guarda en la cuenta (historial) y el mejor puntaje de cada uno **con 10 canciones** entra
  al **ranking**, que se mira **semanal** (arranca cada viernes), **mensual** (cada día 1) o
  **histórico**. Las partidas con otra cantidad quedan en el historial pero no compiten. El ranking es
  **verificado**: la partida se va anotando en la base mientras se juega y la base comprueba cada paso
  (que el video sea del catálogo, que el título acertado sea el suyo y que la partida no se haya
  resuelto más rápido de lo que juega una persona); los puntos los calcula ella, no el navegador. Si
  se corta la red, cada paso se reintenta. Las partidas con canciones propias no
  entran. Si se entra desde la pantalla final, esa partida se guarda al volver de Google. En el ranking sale un nombre corto ("Ana G.") que se cambia en Mi cuenta;
  el mail y la foto no se muestran ni se guardan. La cuenta se borra, con todas sus partidas, desde
  Mi cuenta → **Borrar mi cuenta**.
  En Mi cuenta salen tus **géneros favoritos**: los tres que más sonaron en tus partidas, con su
  porcentaje (`src/favoritos.js`). Con cuenta se cuentan los videos de tus partidas de Un jugador;
  sin cuenta, las canciones que sonaron en este navegador en los dos modos. Sin configurar,
  el juego queda igual que antes.
- **Desafío del día**: las mismas 10 canciones para todos, una sola chance por día y sin
  ranking (no hay ranking diario). Las sortea la base a las 0 h de Argentina con una sal que no está en el repo
  (`public.desafio_del_dia()`), con 3 suplentes por si YouTube no pasa alguna, y a todos les suena cada
  una desde el mismo segundo. Sin cuenta se juega igual y el resultado queda en el navegador; con
  cuenta, además, queda en tu historial y suma a la racha de días.
- **Duelos por link**: al terminar una partida de Un jugador se puede retar a alguien. Le llega un link
  (`?duelo=…`) y juega exactamente las mismas canciones desde el mismo segundo; al final se ve quién
  ganó y la tabla de todos los que lo jugaron. No hace falta cuenta (se escribe un nombre). Los duelos
  no cuentan para el ranking: las canciones ya se conocen.
- **Estadísticas y logros** en Mi cuenta (`src/logros.js`): racha de días, porcentaje de acierto por
  género, las canciones que todavía no sacaste y 11 logros. Salen de las partidas (con cuenta, las de la
  base; sin cuenta, las últimas 150 de ese navegador). Un logro nuevo se festeja en la pantalla final.
- **Ranking por género y ligas privadas**: el ranking se puede filtrar por género (cuentan las partidas
  de 10 canciones jugadas solo con ese género) y por **liga**, un ranking entre amigos que se arma en
  Mi cuenta y se comparte con un link (`?liga=…`); cada uno se suma con su cuenta (`src/ligas.js`).
- **Adivinar el artista**: en Un jugador se elige si se escribe el título o quién la canta (vale
  cualquiera de los artistas cuando son varios). Lleva su propio récord y no entra al ranking.
- **Pistas**: hasta dos por canción (género y artista; en el modo artista, género e inicial). Cada una
  baja un escalón, igual que escuchar un segundo más, sin alargar el audio.
- **Décadas**: un filtro encima de los géneros (60s a 2020s). El año de cada canción es el cuarto
  elemento de su fila en `src/data.js`; las que no lo tienen no entran cuando hay una década elegida.
- **Pulsadores** (con amigos, `src/sala.js`): se abre una sala con un código de 4 letras, cada equipo
  entra desde su celular (`?sala=…`) y toca **¡YO!**; gana el primero que llega a la base y queda
  elegido en la pantalla del que maneja. No hay conexión en tiempo real: los celulares solo avisan
  cuando tocan y el que maneja pregunta a la base mientras hay una canción en juego.
  Cada equipo tiene un lugar fijo en la sala: quitar o renombrar uno no cambia de equipo a los demás
  celulares. La sala sobrevive a recargar la página, y si nadie toca en 5 minutos los pulsadores quedan
  en pausa hasta que se vuelve a reproducir.
- **Reportar una canción**: con la canción revelada, un botón en la esquina de la tapa para avisar que
  es otra versión, que arranca en silencio, etc. Se miran con `npm run reportes`. Además,
  `npm run revisar` le pregunta a YouTube qué videos de `data.js` ya no existen o no se pueden insertar.
- **Listas compartidas**: las canciones propias de YouTube se pueden pasar por link (`?lista=…`) y el
  que lo abre las suma a las suyas. Las propias (audios y YouTube) ahora se juegan eligiendo la ficha
  **"Mis canciones"**: antes las de YouTube se mezclaban siempre y no se podía jugar solo con ellas.
- **Cantidad de canciones por partida** configurable; al agotarse la playlist, termina.
- **No se pierde la partida**: en el celular, el gesto de atrás en plena partida pregunta antes de
  salir; la pantalla no se apaga mientras se juega (Wake Lock), y una partida con amigos que se cortó
  (se recargó la página) se puede **retomar** desde el inicio con el marcador como estaba.
- **Abre sin internet**: un service worker (`public/sw.js`) guarda la app la primera vez, así que
  después se puede abrir sin conexión y jugar con los audios propios. Las páginas se piden siempre
  primero a la red, así que una versión nueva llega apenas hay conexión.
- **No se repiten entre partidas**: las canciones que ya sonaron se guardan localmente y se
  evitan en partidas siguientes hasta agotar la playlist elegida (se puede reiniciar el
  historial manualmente).
- **Tus propios audios**: cargá MP3/M4A desde tu compu (se guardan con IndexedDB y
  funcionan **sin internet**), ideal para jugar sin depender de YouTube.
- Al terminar, **imagen del resultado para compartir**: se dibuja en un canvas con el
  marcador y los nombres de los equipos, se muestra ya armada en la pantalla final
  (tocarla la comparte) y se manda con la Web Share API. Si el navegador
  no comparte archivos, se descarga y se copia el link.
- **Compartir** con la Web Share API (y copia del link como respaldo).
- **Cafecito**: el pedido aparece en la pantalla final desde la primera partida
  terminada en ese navegador (lo jugado se guarda en localStorage). La tarjeta entera sale
  solo en los **momentos altos**, con un texto para cada uno: la primera partida, los hitos
  (3, 5, 10 y cada 10 partidas), pasar un récord que ya se tenía en Un jugador y que gane
  un equipo con amigos. Entre dos tarjetas por récord o por ganador pasan al menos 3
  partidas; en las demás va una versión corta: un gancho y una frase que cambian y los botones. El título es siempre
  un gancho atado a lo que pasó ("El que pierde, invita", "10 partidas. $0."), no "Bancá el proyecto". Son dos: **$5.000 por
  Mercado Pago**, un link de pago de monto fijo que saltea la página de Cafecito, y
  Cafecito para elegir otro monto. En la compu la tarjeta lleva
  además un **QR** a Cafecito (`public/qr-cafecito.svg`), para que cualquiera de la
  juntada lo escanee con su celular. Además hay una tarjeta en el inicio y en Mi cuenta que
  explica para qué es (playlists nuevas, dominio y hosting, cero anuncios), un botón en la
  barra de secciones y un renglón (`src/cafecito.js`) en el ranking, en los celulares que
  hacen de pulsador (ahí también con el botón de $5.000 por Mercado Pago) y en la partida, cada 5 canciones y con la canción ya revelada. Se miden
  las veces que se ve (`cafecito_visto`) y los clics (`cafecito`), los dos con `desde`:
  `final`, `final_mp` y `pulsador_mp` (los de Mercado Pago, solo en los clics), `inicio`, `cuenta`, `barra`, `ranking`, `pulsador` o `partida`. El `final` sale cada
  vez que se muestra, con `momento` y si llevaba `qr`; los demás, una vez por visita y solo
  si llegaron a entrar en la pantalla. Lo que se escanea
  con el QR va directo a Cafecito y no se puede medir desde acá.
- **Si el audio no arranca, se avisa** (`src/espera.js`): después de apretar "Reproducir", si YouTube tarda la
  tapa dice que está cargando y, si a los 8 segundos no sonó, en lugar de los botones de siempre aparecen **Probar de
  nuevo** y **Probar con otra canción** (esta última solo si la canción nunca llegó a sonar: si ya se
  escuchó, cambiarla sería esquivar la que no se sabe). Antes la pantalla decía "Sonando…" en silencio.
  En el iPhone y el iPad el aviso sale a los 2,5 segundos si el reproductor se quedó quieto, y la tapa
  pide **un toque que cae directo en el reproductor de YouTube** (`toqueDirecto` en `main.js`): el permiso para
  sonar que le llega desde nuestros botones vence al segundo y en iOS 27 a veces se pierde.
  En la primera canción de la primera partida, además, se recuerda subir el volumen.
- La canción se **precarga apenas se sortea** (muteada y tapada), así "Reproducir 1 segundo"
  suena al instante en vez de esperar a que bufferee.
- Página aparte **Cómo se juega** (`/como-se-juega/`, con un botón desde el inicio y desde Mi cuenta),
  con la misma barra de secciones que el juego (y lo mismo **Privacidad**): las
  reglas a la vista y las preguntas frecuentes plegadas, con datos estructurados `FAQPage`;
  imagen de OpenGraph en **PNG** (WhatsApp y Facebook no muestran previews en SVG) y
  `manifest.webmanifest` para instalarla desde el celular.
- **Partidas personalizadas** (`/partidas-personalizadas/`): explica el servicio (armar la lista de un festejo y
  ayudar a prepararla) y tiene un formulario de pedido que va a `/api/mensaje` (formulario
  `partidas-personalizadas`). Se cobra el armado, nunca escuchar las canciones. La arma `scripts/paginas.mjs` y
  el envío es `src/pedido.js`. Se entrega con un link
  (`?partida=…`, `src/medida.js`) que abre Armar partida con la playlist del festejo ya puesta y sin mostrar los
  títulos. Las canciones salen de la base cada vez: no se guarda nada en el navegador y anda en cualquier aparato.
  Para crearla: Mis canciones → Compartir esta lista por link (hasta 150 canciones), y en ese link cambiar
  `?lista=` por `?partida=` (es la misma tabla). Un jugador con una partida a medida no suma al ranking.
- **Comentarios**: formulario en Mi cuenta → Ayuda (comentario + nombre y mail opcionales) que va a
  `/api/mensaje`: queda en la base (`mensajes`) y avisa por mail. Se manda sin recargar la página; si el
  envío falla (por ejemplo con `npm run dev`, donde no hay `/api`) lo escrito queda para probar de nuevo.
- Responsive (pensado también para celular).

## 🚀 Desarrollo

Requiere [Node.js](https://nodejs.org) 22+.

```bash
npm install     # instala dependencias
npm run dev     # servidor de desarrollo (http://localhost:5173)
npm test        # pruebas (node --test): utilidades, autocompletado y catálogo
npm run build   # genera la versión de producción en dist/
npm run preview # sirve el build de dist/ para probarlo
```

`npm run build` corre antes `npm run catalogo:verificar`: si `db/catalogo_solo.sql` quedó viejo
respecto de `src/data.js`, el build falla (y el deploy no sale) en vez de publicar canciones que el
ranking descartaría.

> **Importante:** el juego usa el reproductor de YouTube, que **solo funciona servido
> por http(s)** (con `npm run dev`, `npm run preview` o ya deployado). Abrir el HTML
> como archivo (`file://`) bloquea los videos de YouTube; en ese caso usá la playlist
> **"🎵 Mis canciones"** (tus audios locales), que anda igual sin internet.

## 📁 Estructura

```
├── index.html          # markup, SEO (metadatos + JSON-LD) y contenedores de la app
├── como-se-juega/
│   └── index.html      # página de Cómo se juega + preguntas frecuentes (FAQPage)
├── public/
│   ├── favicon.svg      # ícono
│   ├── icon-192.png     # íconos del manifest (generados desde favicon.svg)
│   ├── icon-512.png
│   ├── icon-maskable-512.png # el mismo dibujo con margen, para Android
│   ├── og.svg           # fuente de la imagen para redes
│   ├── og.png           # imagen para redes (la que leen WhatsApp/Facebook/X)
│   ├── manifest.webmanifest
│   ├── sw.js            # service worker: la app abre sin internet
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── main.js          # estado, lógica de juego, render y arranque
│   ├── data.js          # las playlists (título, artista, id de YouTube)
│   ├── titulos.js       # autocompletado de Un jugador: armar la lista, buscar y comprobar
│   ├── relleno.js       # títulos que solo aparecen como opciones del autocompletado
│   ├── sharecard.js     # dibuja y comparte la imagen del resultado
│   ├── cuenta.js        # cuentas con Google, partidas guardadas y ranking (habla con /api)
│   ├── motion.js        # animaciones que no salen solo con CSS (marcador, papelitos, indicadores)
│   ├── api.js           # la llamada a /api que usan todos los que guardan algo fuera del navegador
│   ├── fijas.js         # desafío del día y duelos: partidas con las canciones fijas
│   ├── medida.js        # partidas a medida: el link que abre una playlist armada para un festejo
│   ├── logros.js        # estadísticas y logros, calculados de las partidas
│   ├── ligas.js         # ligas privadas (un ranking entre amigos)
│   ├── sala.js          # pulsadores: la sala y el botón ¡YO! de cada celular
│   ├── espera.js        # el vigía del audio: avisa si se apretó reproducir y no suena
│   ├── extras.css       # estilos y animaciones de todo lo anterior
│   ├── share.js         # compartir el link del juego (lo usan las dos páginas)
│   ├── como-se-juega.js # arranque de la página de Cómo se juega
│   ├── pedido.js        # manda el formulario de partidas personalizadas
│   ├── utils.js         # helpers puros (localStorage, escape, parseo de links)
│   ├── idb.js           # persistencia de audios en IndexedDB
│   └── styles.css       # estilos
├── servidor/
│   └── api.mjs          # /api: verifica el token de Google, lleva la sesión y habla con la base
├── api/index.mjs        # la entrada de /api en Vercel
├── db/
│   ├── esquema.sql      # tablas y funciones de la base (Postgres en Neon)
│   └── catalogo_solo.sql # catálogo contra el que la base verifica las partidas (generado)
├── scripts/
│   ├── catalogo-solo.mjs # genera db/catalogo_solo.sql desde src/data.js (npm run catalogo)
│   ├── db.mjs           # ejecuta un .sql contra la base (npm run db -- <archivo>)
│   ├── revisar-videos.mjs # lista los videos de data.js que ya no andan (npm run revisar)
│   └── reportes.mjs     # lista las canciones reportadas desde la partida (npm run reportes)
├── tests/               # pruebas con node --test (npm test)
├── vite.config.js
└── vercel.json          # build, rutas, región y cabeceras en Vercel
```

## 👤 Cuentas y ranking

La base es Postgres en [Neon](https://neon.tech) y la API es una sola función
(`servidor/api.mjs`, en `/api/*`), que corre en Vercel. El navegador nunca ve la clave de la base: la página
le manda a la función el token de Google, la función lo verifica, abre la sesión con una cookie
(`HttpOnly`, 30 días) y llama a las funciones SQL de `db/esquema.sql`, que son las que cuidan el
ranking.

1. Crear un proyecto en Neon (región **AWS São Paulo**) y copiar la cadena de conexión.
2. Copiar `.env.example` a `.env` y completar `DATABASE_URL` y `SESSION_SECRET`. Después crear
   las tablas y subir el catálogo:

   ```bash
   npm run db -- db/esquema.sql
   npm run catalogo:subir
   ```

3. En Vercel (Settings → Environment Variables) cargar las mismas `DATABASE_URL` y
   `SESSION_SECRET`. Si `SESSION_SECRET` cambia, todos tienen que volver a entrar.
4. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials), en el **ID de
   cliente OAuth** (aplicación web):
   - **Orígenes autorizados de JavaScript** (los pide el botón de Google, que entra sin salir de la
     página): `https://enunanota.com.ar`, `https://www.enunanota.com.ar`,
     `http://localhost` y `http://localhost:8888`.
   - **URI de redireccionamiento autorizados** (la redirección que queda de respaldo si el botón no
     carga): `https://enunanota.com.ar/api/auth/google-vuelta` y la misma para `www.`

   El ID de cliente es público y está en `src/cuenta.js` y en la función (`GOOGLE_CLIENT_ID`).

Para probarlo en local hace falta correr la función: `npx vercel dev --listen 8888` (con `npm run dev` solo,
las cuentas y el ranking no responden; el juego anda igual).

**Al actualizar el sitio con cambios en `db/esquema.sql`**: primero la base y después el deploy. El
esquema se puede volver a ejecutar sin romper nada y las funciones nuevas siguen aceptando las llamadas
de la versión anterior, así que el sitio viejo sigue andando mientras tanto:

```bash
npm run db -- db/esquema.sql
npm run catalogo:subir
```

En la misma base viven, además de las cuentas y las partidas, el desafío de cada día (`desafios`), los
duelos, las ligas, los reportes, las listas compartidas y las salas de pulsadores. Lo que se puede
escribir sin cuenta (reportes, listas, salas) tiene un tope por hora en `servidor/api.mjs`.

**Al agregar o cambiar canciones en `src/data.js`**: correr `npm run catalogo` y después
`npm run catalogo:subir`. Si no, las partidas en las que suene una canción nueva se descartan del
ranking. Lo primero lo controla el build (`catalogo:verificar`); subirlo a la base sigue siendo a mano.

**Moderación**: para sacar del ranking un nombre ofensivo o un puntaje hecho con trampa, marcar la
cuenta como oculta en la consola SQL de Neon — deja de figurar para los demás, pero ella se sigue
viendo:

```sql
update public.usuarios set oculto = true where nombre = 'El nombre';
```

La función de `/api` tiene además un límite de 120 pedidos por minuto por IP; pasado eso Vercel
responde 429 sin ejecutarla. Es una regla del Firewall del proyecto (no está en el código).

## 📊 Medición (Google Analytics 4)

La medición está en `src/analytics.js` (ID de la propiedad al principio; vacío, se apaga). En
`localhost` no se manda nada: cada evento se ve en la consola como `[analytics] …`. Con
`?interno=1` un navegador queda marcado como tráfico interno.

| Evento | Cuándo | Parámetros |
|---|---|---|
| `seccion` | Se toca Jugar, Ranking o Mi cuenta | `seccion` |
| `armar_partida` | Se abre Armar partida | `modo_juego`, `desde` (inicio · ranking) |
| `modo_elegido` | Se cambia entre Con amigos y Un jugador | `modo_juego` |
| `repetir_ultima` | Se toca Repetir la última | `modo_juego`, `canciones_por_partida` |
| `partida_iniciada` | Arranca una partida | `modo_juego`, `origen` (nueva · repetir), `generos`, `cantidad_generos`, `equipos`, `canciones_por_partida`, `resta_puntos`, `canciones_disponibles` |
| `cancion_sonada` | Suena por primera vez una canción | `modo` (corte · continuo), `modo_juego`, `numero`, `tipo` (youtube · propia) |
| `ronda_grupo` | Con amigos: se anota una canción | `resultado` (acierto · robo · erro · todos · algunos · ninguno · salteada), `segundos`, `sin_cortar`, `numero`, `equipos` |
| `solo_respuesta` | Un jugador: se resuelve una canción | `respuesta` (acierto · error · no_se), `segundos`, `errados`, `puntos`, `numero` |
| `partida_terminada` | Termina una partida | `modo_juego`, `motivo` (limit · agotada · manual), `origen`, `canciones`, `equipos`, `puntos_ganador`, `duracion_seg` |
| `partida_abandonada` | Se cierra la pestaña en plena partida | `modo_juego`, `numero`, `momento` (ready · listening · continuous · decide · answering), `sono` (si · no: si esa canción llegó a sonar), `sin_audio` (si · no: si tenía el aviso a la vista), `origen`, `canciones_por_partida`, `duracion_seg` |
| `sin_audio` | Se apretó reproducir y el audio no llegó | `accion` (aviso · reintentar · otra · sono · sono_reintento · sono_toque · sin_reproductor), `momento`, `numero`, `modo_juego`, `tipo` (youtube · propia), `sono`, `reproductor` (estado del reproductor de YouTube: -1 sin empezar, 3 cargando) |
| `record_nuevo` | Un jugador: récord del navegador | `puntos`, `anterior`, `canciones_por_partida` |
| `revancha` | Revancha / Jugar otra vez | `canciones`, `modo_juego` |
| `error_youtube` | Un video no se pudo reproducir | `momento`, `codigo`, `video`, `cancion` |
| `ranking_visto` | Se abre o se cambia el ranking | `canciones_por_partida`, `periodo`, `desde` (seccion · inicio · final · guardado · periodo) |
| `partida_guardada` | La partida entra al ranking | `canciones_por_partida`, `puntos`, `puesto` |
| `partida_descartada` | La base no la acepta | `canciones_por_partida`, `por` (propias · base) |
| `invitacion_cuenta` | Al final, sin cuenta, se ofrece entrar | `desde`, `canciones_por_partida` |
| `cuenta` | Entrar, volver de Google, salir, renombrar, borrar | `accion` (entrar · entro · cancelo · salir · renombrar · borrar), `desde`, `detalle` |
| `login` | Entró con Google (evento recomendado de GA4) | `method` |
| `error_cuenta` | Falló algo de la cuenta o el ranking | `donde` (google · nombre · guardar · ranking · mis_partidas · borrar) |
| `partida_retomada` | Con amigos: se retoma una partida que se había cortado | `numero`, `canciones_por_partida`, `equipos` |
| `mis_canciones` | Mis canciones | `accion` (abrir · cancion_agregada · cancion_quitada · link_pegado · link_borrado · audio_quitado), `desde`, `total` |
| `audio_propio_cargado` | Se cargan audios de la compu | `cantidad`, `fallidos`, `total` |
| `preferencia_cambiada` | Se cambia "Restar un punto" | `resta_puntos`, `desde` (setup · cuenta) |
| `historial_reiniciado` | Se reinicia el historial de sonadas | `canciones` |
| `compartir` | Link del juego o imagen del resultado | `que` (link · resultado), `desde`, `resultado`, `canciones`, `modo_juego` |
| `cafecito_visto` / `cafecito` | Se vio un pedido / clic en un botón | `desde` y, en el del final, `partidas`, `canciones`, `momento` (primera · hito · record · gano · chico), `qr` (si · no) / `desde`, `pantalla`, `partidas`, `momento` (solo desde `final` y `final_mp`) |
| `comentario` | Se manda el formulario | `estado` (enviado · error) |
| `pedido` | Formulario de partidas personalizadas | `accion` (empezar · enviado · error) y, al enviarlo, `evento` (qué festejan) |
| `partida_medida` | Se abre el link de una partida a medida | `accion` (abrir · no: el código no existe · error: sin red), `canciones` |
| `desafio` | Desafío del día | `accion` (empezar · terminar), `puntos`, `canciones` |
| `duelo` | Duelos por link | `accion` (ver · empezar · terminar · crear), `jugado`, `jugaron`, `gano`, `puntos`, `canciones` |
| `logro` | La partida destrabó logros | `logros` (los ids, separados por coma) |
| `liga` | Ligas privadas | `accion` (crear · unirse · salir · invitar) |
| `pista` | Un jugador: se pide una pista | `pista` (genero · artista · inicial), `numero`, `segundos` |
| `decadas` | Se cambia el filtro de décadas | `decadas` |
| `sala` | Pulsadores | `accion` (abrir · compartir · entrar · pulsar · pulso), `estado`, `equipos`, `numero` |
| `cancion_reportada` | Se reporta una canción | `motivo`, `video`, `cancion` |

`partida_iniciada` suma `tipo` (desafio · duelo · medida), `decadas`, `adivina` y `pulsadores`;
`solo_respuesta`, `pistas` y `adivina`; `ranking_visto`, `genero` y `liga`; `mis_canciones`, las
acciones `lista_compartida` y `lista_importada`; `compartir`, `que: duelo`; y `preferencia_cambiada`,
`adivina`.

`origen` dice de dónde salió la partida: nueva (Armar partida) · repetir · revancha · retomada · desafio ·
duelo. La revancha no manda `partida_iniciada` (tiene su propio evento): para contar partidas hay que
sumar las dos. En `sin_audio`, `aviso` es que se mostró la ayuda (a los 8 segundos sin audio; en iPhone, a los 2,5 si el reproductor está quieto), `sono`
que el audio llegó solo con la ayuda a la vista, `sono_toque` que arrancó con el toque directo en la tapa y `sin_reproductor` que el reproductor de YouTube no
había cargado al apretar reproducir.

Propiedad de usuario: `con_cuenta` (si · no). Con sesión abierta va además el `user_id` (el ID interno
de la cuenta, nunca el nombre ni el mail), que junta en una persona lo que hace en
distintos dispositivos. Para verlo en los informes, en Administrar → Recopilación de datos →
Identidad para los informes usar "Combinada" u "Observada".

**Para que los parámetros aparezcan en los informes** hay que darlos de alta una vez en
Administrar → Definiciones personalizadas: como **dimensión de evento** `modo_juego`, `desde`,
`resultado`, `respuesta`, `accion`, `motivo`, `periodo`, `donde`, `tipo`, `que`, `seccion`, `origen`, `sono`,
`sin_audio`, `reproductor`
(y los que se quieran mirar); como **métrica** `segundos`, `puntos`, `duracion_seg`, `numero` y
`canciones`; y `con_cuenta` como **dimensión de usuario**. Los eventos se cuentan solos sin esto.

## 🌐 Deploy

El sitio está en Vercel (`vercel.json`): cada push a `main` corre las pruebas y `npm run build`, y
publica `dist/`. Además de las variables de entorno, hay que crear a mano la
regla del Firewall: `/api/*`, 120 pedidos cada 60 segundos por IP, respuesta 429.

Los comentarios y los pedidos se guardan en la tabla `mensajes`. Para que además lleguen por mail hacen
falta `RESEND_API_KEY` (de [Resend](https://resend.com)) y `AVISOS_PARA` (la casilla). Sin un dominio
verificado, Resend solo manda a la casilla de la propia cuenta; con uno, el remitente va en `AVISOS_DE`.

## 📝 Notas

La app **no aloja música**: reproduce videos de YouTube que ya existen, o los archivos
de audio que cada persona carga en su propio navegador. Los links y audios quedan
guardados **solo localmente** (localStorage / IndexedDB).

## Licencia

[MIT](LICENSE)
