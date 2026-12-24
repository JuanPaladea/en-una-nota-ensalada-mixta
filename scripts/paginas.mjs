// Páginas para buscadores: una por género, una de "adivinar canciones" que las
// junta, una para las fiestas y la de partidas personalizadas (el pedido por
// formulario, que atiende src/pedido.js).
//
// La gente busca "juego de adivinar canciones de cumbia" o "juegos para Año
// Nuevo", no "En una nota": cada página responde una de esas búsquedas, cuenta
// qué trae el juego (cuántas canciones, de qué años, qué artistas) y lleva al
// juego con ese género ya elegido (?genero=…, lo toma main.js).
//
// Las cuentas salen de src/data.js, así que se arman con este script:
//   node scripts/paginas.mjs              escribe los HTML (y se suben al repo)
//   node scripts/paginas.mjs --verificar  falla si alguno quedó viejo
// El build corre la verificación (prebuild): si se agregan canciones y no se
// vuelve a correr, el deploy no sale con números viejos.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GENRES } from "../src/data.js";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITIO = "https://enunanota.com.ar/";
export const HUB = "adivinar-canciones";
export const FIESTAS = "juego-para-fiestas";
export const PEDIDOS = "partidas-personalizadas";

// Lo que no sale de los datos: la dirección, cómo se nombra en una frase y una
// bajada propia. Sin nombres de artistas acá: esos salen del catálogo.
const GEN = {
  rock:       { slug:"rock-nacional", tema:"canciones de rock nacional",
    bajada:"Los himnos del rock argentino que se cantan de memoria en cualquier juntada. Con un segundo alcanza para saber cuál es… o para discutir cuál era." },
  cumbia:     { slug:"cumbia-y-cuarteto", tema:"canciones de cumbia y cuarteto",
    bajada:"La cumbia y el cuarteto que no faltan en ningún cumpleaños: para la parte de la noche en que ya nadie se queda sentado." },
  pop:        { slug:"pop-latino-y-reggaeton", tema:"canciones de pop latino y reggaetón",
    bajada:"Reggaetón y pop latino para la previa: los estribillos que todos saben aunque digan que no." },
  inter:      { slug:"rock-y-pop-internacional", tema:"canciones de rock y pop internacional",
    bajada:"Rock y pop en inglés de todas las épocas: a ver quién sigue la canción sin inventar la letra." },
  clasicos:   { slug:"clasicos-80s-y-90s", tema:"canciones de los 80 y los 90",
    bajada:"Lo que sonaba en los 80 y los 90, en la radio, en los casamientos y en los cassettes. Ideal para jugar con padres, tíos y abuelos." },
  disney:     { slug:"disney-y-peliculas", tema:"canciones de Disney y películas",
    bajada:"Canciones de Disney y de películas: grandes y chicos juegan a la par, y los grandes suelen perder." },
  fiesta:     { slug:"fiesta", tema:"canciones de fiesta",
    bajada:"Los temas para saltar, los de los casamientos y las fiestas de quince: para cuando el juego ya es una fiesta." },
  rockes:     { slug:"rock-en-espanol", tema:"canciones de rock en español",
    bajada:"Rock en español de toda Latinoamérica y España: clásicos de estadio para cantar abrazados." },
  urbano:     { slug:"trap-y-urbano", tema:"canciones de trap y urbano",
    bajada:"Trap y música urbana, de las sesiones a los hits: para los que se saben todas las letras." },
  baladas:    { slug:"baladas-romanticas", tema:"baladas románticas",
    bajada:"Baladas románticas para cantar a los gritos: nadie se resiste a un estribillo de despecho." },
  folklore:   { slug:"folklore-argentino", tema:"canciones de folklore argentino",
    bajada:"Zambas, chacareras y los clásicos del folklore argentino: para la peña, el asado y la sobremesa." },
  infantiles: { slug:"canciones-infantiles", tema:"canciones infantiles",
    bajada:"Canciones infantiles de siempre y de ahora: para jugar con los chicos (y con los grandes que se las saben todas)." },
  popnac:     { slug:"pop-nacional", tema:"canciones de pop nacional",
    bajada:"Pop argentino de las últimas décadas: los temas que pasaron por todas las radios y todas las previas." },
  boybands:   { slug:"boy-bands-y-pop-2000s", tema:"canciones de boy bands y pop de los 2000",
    bajada:"Boy bands, girl bands y el pop de los 2000: los hits que se cantaban con el cepillo como micrófono." },
  cachengue:  { slug:"cachengue-y-rkt", tema:"canciones de cachengue y RKT",
    bajada:"Cachengue, RKT y cumbia de boliche: los temas de la noche, para jugar en la previa." },
  kpop:       { slug:"k-pop", tema:"canciones de K-pop",
    bajada:"Los grupos y solistas coreanos que llenan estadios. ¿Te alcanza un segundo para reconocer el estribillo?" },
};

// Las mesas de las fiestas: qué géneros van juntos según quién juega
const COMBOS = [
  { titulo:"Con toda la familia", d:"Para la mesa de Navidad: que jueguen los abuelos, los tíos y los chicos",
    generos:["clasicos", "infantiles", "disney", "folklore"] },
  { titulo:"La previa de Año Nuevo", d:"Los temas para saltar antes de las doce",
    generos:["fiesta", "cachengue", "cumbia", "pop"] },
  { titulo:"Amigos de toda la vida", d:"Los que se cantaban en las juntadas de siempre",
    generos:["rock", "rockes", "popnac", "clasicos"] },
  { titulo:"Los más chicos", d:"Para que jueguen ellos mientras los grandes levantan la mesa",
    generos:["infantiles", "disney"] },
];

/* ---------- datos ---------- */
const sinEmoji = (s)=> s.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}️]/gu, "").replace(/\s+/g, " ").trim();
const esc = (s)=> String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const miles = (n)=> n.toLocaleString("es-AR");

function datosGenero(g){
  const anios = g.songs.map(s=> s[3]).filter(Boolean);
  // Los artistas que más suenan en el género; a igual cantidad, por nombre
  const cuenta = new Map();
  // Los invitados ("X ft. Y") cuentan para el principal
  g.songs.forEach(([, a])=>{
    const quien = a.split(/\s+(?:ft\.?|feat\.?|featuring)\s+/i)[0].trim();
    cuenta.set(quien, (cuenta.get(quien) || 0) + 1);
  });
  const artistas = [...cuenta].sort((x, y)=> y[1] - x[1] || x[0].localeCompare(y[0], "es")).map(([a])=> a);
  return {
    ...GEN[g.id], id: g.id, em: g.em, nombre: sinEmoji(g.name),
    canciones: g.songs.length,
    desde: anios.length ? Math.min(...anios) : null,
    hasta: anios.length ? Math.max(...anios) : null,
    artistas: artistas.slice(0, 24), totalArtistas: artistas.length,
  };
}
const capital = (s)=> s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- partes comunes ---------- */
// pre: cuánto hay que subir hasta la raíz ("../" o "../../"). Los links son
// relativos, como en Cómo se juega, para que el sitio ande también en subcarpetas.
function cabeza({ titulo, descripcion, ruta, ogTitulo, jsonld }){
  const url = SITIO + ruta;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <!-- Página generada por scripts/paginas.mjs: los cambios van ahí, no acá -->
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#140a24" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/icon-192.png" />
  <link rel="manifest" href="/manifest.webmanifest" />

  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="En una nota · Ensalada mixta" />
  <meta property="og:title" content="${esc(ogTitulo)}" />
  <meta property="og:description" content="${esc(descripcion)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITIO}og.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="En una nota · Ensalada mixta — el juego para cantar con amigos" />
  <meta property="og:locale" content="es_AR" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(ogTitulo)}" />
  <meta name="twitter:description" content="${esc(descripcion)}" />
  <meta name="twitter:image" content="${SITIO}og.png" />
${jsonld ? `
  <script type="application/ld+json">
${JSON.stringify(jsonld, null, 2).replace(/^/gm, "  ")}
  </script>
` : ""}</head>`;
}

function barra(pre){
  return `  <header class="topnav">
    <div class="topnav-in">
      <a class="brand" href="${pre}" aria-label="En una nota · Ensalada mixta, volver al juego">
        <span class="note" aria-hidden="true"><svg viewBox="6 16 88 76"><g transform="rotate(-8 50 40)"><path d="M50 54 C38 46 40 28 52 20 C62 30 62 46 50 54 Z" fill="#a6ff3d"/><path d="M50 51 C48 41 49 31 52 23" fill="none" stroke="#5fb31c" stroke-width="2.4" stroke-linecap="round"/></g><g fill="#25e0d6" transform="translate(30 40) rotate(-16) scale(.44) translate(-50 -51)"><ellipse cx="40" cy="70" rx="14" ry="10.5" transform="rotate(-22 40 70)"/><rect x="48" y="22" width="8" height="48" rx="2"/><path d="M52 22 C60 34 76 36 73 56 C70 46 62 42 52 42 Z"/></g><g fill="#ffcb2e" transform="translate(70 38) rotate(14) scale(.44) translate(-50 -51)"><ellipse cx="40" cy="70" rx="14" ry="10.5" transform="rotate(-22 40 70)"/><rect x="48" y="22" width="8" height="48" rx="2"/><path d="M52 22 C60 34 76 36 73 56 C70 46 62 42 52 42 Z"/></g><path d="M12 56 H88 C88 78 72 90 50 90 C28 90 12 78 12 56 Z" fill="#ff2e88"/><rect x="8" y="51" width="84" height="9" rx="4.5" fill="#ff5fa3"/></svg></span>
        <span class="logo"><span class="en">EN</span> <span class="una">UNA</span> <span class="nota">NOTA</span></span>
      </a>
      <span class="tagline">🥗 ensalada mixta</span>
      <nav class="tabs" aria-label="Secciones">
        <a class="tab" data-tab="jugar" href="${pre}" aria-current="page">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>
          <span>Jugar</span>
        </a>
        <a class="tab" data-tab="ranking" href="${pre}#ranking">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>
          <span>Ranking</span>
        </a>
        <a class="tab" data-tab="cuenta" href="${pre}#cuenta">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          <span>Mi cuenta</span>
        </a>
      </nav>
    </div>
  </header>`;
}

function pie(script = "como-se-juega"){
  return `    <div class="footer-note">
      Hecho para jugar en casa · La app no aloja música: usa los videos de YouTube (o tus propios archivos de audio).<br>
      Para saber cuánta gente juega usamos Google Analytics, que mide el uso de forma anónima: no guardamos datos personales ni los vendemos.
    </div>
  </main>

  <!-- El mismo script que Cómo se juega: estilos, medición y el botón de compartir -->
  <script type="module" src="/src/${script}.js"></script>
</body>
</html>
`;
}

// Link al juego con géneros ya elegidos: abre Armar partida con esos tildados
const alJuego = (pre, ids, modo)=> `${pre}?genero=${ids.join(",")}${modo === "solo" ? "&modo=solo" : ""}`;

function listaGeneros(pre, actual){
  return `<nav class="gen-links" aria-label="Otros géneros">
${GENRES.filter(g=> g.id !== actual).map(g=>{
    const d = datosGenero(g);
    return `          <a class="gen-link" href="${pre}${HUB}/${d.slug}/"><span aria-hidden="true">${d.em}</span>${esc(d.nombre)}<small>${d.canciones} canciones</small></a>`;
  }).join("\n")}
        </nav>`;
}

const comoSeJuega = `<ol class="reglas">
            <li><b>Suena un segundo</b>El juego elige la canción y la mantiene tapada: nadie sabe cuál es.</li>
            <li><b>¡YO!</b>El primero que lo grita tiene que seguir cantando la parte que sigue.</li>
            <li><b>Se revela</b>Aparece la canción con su imagen y el grupo decide si la pegó.</li>
          </ol>`;

/* ---------- las páginas ---------- */
function paginaGenero(g){
  const d = datosGenero(g);
  const pre = "../../";
  const ruta = `${HUB}/${d.slug}/`;
  const anios = d.desde && d.hasta && d.desde !== d.hasta ? `, de ${d.desde} a ${d.hasta}` : "";
  const titulo = `Adivinar ${d.tema}: juego para cantar con amigos · En una nota`;
  const descripcion = `Juego gratis para adivinar ${d.tema}: suena un segundo, se corta y hay que seguir cantando. ${d.canciones} canciones${anios}. Con amigos o de a uno, sin instalar nada.`;
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "En una nota", item: SITIO },
      { "@type": "ListItem", position: 2, name: "Adivinar canciones", item: SITIO + HUB + "/" },
      { "@type": "ListItem", position: 3, name: d.nombre, item: SITIO + ruta },
    ],
  };
  return `${cabeza({ titulo, descripcion, ruta, ogTitulo: `Adiviná ${d.tema} · En una nota`, jsonld })}
<body>
${barra(pre)}

  <main class="wrap app">
    <div class="hdr">
      <a class="back" href="${pre}${HUB}/" onclick="return volverAtras()" aria-label="Volver">‹</a>
      <h1 class="hdr-t"><small>${d.em} ${esc(d.nombre)}</small>Adiviná ${esc(d.tema)}</h1>
    </div>

    <div class="ayuda">
      <div class="ayuda-main">
        <p class="ayuda-intro">${esc(d.bajada)} En <b>En una nota</b> suena un segundo de una canción al azar, se corta
          y hay que <b>seguir cantando la que sigue</b>. Gratis, desde el celular, la compu o la tele.</p>

        <ul class="resumen">
          <li><span aria-hidden="true">🎵</span><b>${d.canciones} canciones${anios}</b>Nunca se repiten en la misma partida, y entre partidas se recuerda lo que ya sonó.</li>
          <li><span aria-hidden="true">🎤</span><b>${d.totalArtistas} artistas</b>Se puede mezclar con cualquiera de los otros ${GENRES.length - 1} géneros.</li>
        </ul>

        <section class="bloque" aria-labelledby="t-artistas">
          <h2 class="bloque-t" id="t-artistas"><span aria-hidden="true">🎙️</span> Quiénes suenan</h2>
          <p class="artistas">${d.artistas.map(esc).join(" · ")}${d.totalArtistas > d.artistas.length ? ` y ${d.totalArtistas - d.artistas.length} más` : ""}</p>
        </section>

        <section class="bloque" aria-labelledby="t-como">
          <h2 class="bloque-t" id="t-como"><span aria-hidden="true">👥</span> Cómo se juega con amigos</h2>
          ${comoSeJuega}
          <p class="ayuda-mas">¿De a uno? En <b>Un jugador</b> escribís el título y sumás más puntos cuanto menos tengas que escuchar.
            <a href="${pre}como-se-juega/">Todas las reglas</a>.</p>
        </section>
      </div>

      <aside class="ayuda-side">
        <div class="cta-card">
          <div class="bloque-t">¿Arrancamos?</div>
          <a class="btn mag big" href="${alJuego(pre, [d.id])}">▶ Jugar con amigos</a>
          <a class="btn ghost big" href="${alJuego(pre, [d.id], "solo")}">🎧 Jugar solo</a>
          <button type="button" class="btn ghost big" onclick="shareGame('${d.id}')">📲 Pasáselo al grupo</button>
        </div>

        <h2 class="bloque-t lista-t"><span aria-hidden="true">🥗</span> Otros géneros</h2>
        ${listaGeneros(pre, d.id)}
        <p class="ayuda-mas"><a href="${pre}${FIESTAS}/">🎄 Para jugar en las fiestas</a> ·
          <a href="${pre}${PEDIDOS}/">🎁 Una partida a medida</a></p>
      </aside>
    </div>

${pie()}`;
}

function paginaHub(){
  const pre = "../";
  const ruta = `${HUB}/`;
  const total = GENRES.reduce((n, g)=> n + g.songs.length, 0);
  const titulo = "Juego de adivinar canciones gratis: con amigos o de a uno · En una nota";
  const descripcion = `Juego para adivinar canciones online y gratis: suena un segundo, se corta y hay que seguir cantando. ${miles(total)} canciones en ${GENRES.length} géneros, desafío del día y duelos.`;
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "¿Cómo es el juego de adivinar canciones?",
        acceptedAnswer: { "@type": "Answer", text: "Suena un segundo de una canción elegida al azar y se corta. Con amigos, el equipo que grita “¡YO!” primero tiene que seguir cantando la parte que sigue. De a uno, se escribe el título: si sale con un segundo vale 10 puntos, y cada segundo más que haga falta escuchar vale menos." } },
      { "@type": "Question", name: "¿Hay que pagar o instalar algo?",
        acceptedAnswer: { "@type": "Answer", text: "No. Es gratis, sin anuncios y se juega desde el navegador del celular, la compu o la tele. Registrarse es opcional y solo sirve para el ranking." } },
      { "@type": "Question", name: "¿Qué géneros tiene?",
        acceptedAnswer: { "@type": "Answer", text: `${miles(total)} canciones en ${GENRES.length} géneros: ${GENRES.map(g=> sinEmoji(g.name)).join(", ")}. Se pueden mezclar y filtrar por década.` } },
    ],
  };
  return `${cabeza({ titulo, descripcion, ruta, ogTitulo: "Juego de adivinar canciones · En una nota", jsonld })}
<body>
${barra(pre)}

  <main class="wrap app">
    <div class="hdr">
      <a class="back" href="${pre}" onclick="return volverAtras()" aria-label="Volver">‹</a>
      <h1 class="hdr-t"><small>Gratis y sin instalar nada</small>Juego de adivinar canciones</h1>
    </div>

    <div class="ayuda">
      <div class="ayuda-main">
        <p class="ayuda-intro">Suena <b>un segundo</b> de una canción elegida al azar, se corta y hay que adivinar cuál es…
          o, como en el clásico de las juntadas, <b>seguir cantando la parte que sigue</b>. ${miles(total)} canciones en
          ${GENRES.length} géneros, para jugar con amigos en un solo celular o de a uno contra el reloj.</p>

        <section class="bloque" aria-labelledby="t-generos">
          <h2 class="bloque-t" id="t-generos"><span aria-hidden="true">🥗</span> Elegí el género</h2>
          ${listaGeneros(pre, null)}
        </section>

        <section class="bloque" aria-labelledby="t-amigos">
          <h2 class="bloque-t" id="t-amigos"><span aria-hidden="true">👥</span> Con amigos</h2>
          ${comoSeJuega}
        </section>

        <section class="bloque bloque-card" aria-labelledby="t-solo">
          <h2 class="bloque-t" id="t-solo"><span aria-hidden="true">🎧</span> De a uno</h2>
          <p>Escribís el título (o el artista) y el juego lo comprueba. Si la sacás con <b>1 segundo valen 10 puntos</b>;
            si no, se repite un poco más largo y vale menos. Hay un <b>desafío del día</b> con las mismas 10 canciones
            para todos, <b>duelos</b> por link para retar a alguien con tus mismas canciones y un <b>ranking</b> semanal.</p>
        </section>
      </div>

      <aside class="ayuda-side">
        <div class="cta-card">
          <div class="bloque-t">¿Arrancamos?</div>
          <a class="btn mag big" href="${pre}">▶ ¡A jugar!</a>
          <button type="button" class="btn ghost big" onclick="shareGame('${HUB}')">📲 Pasáselo al grupo</button>
        </div>
        <p class="ayuda-mas"><a href="${pre}${FIESTAS}/">🎄 Para jugar en las fiestas</a> ·
          <a href="${pre}${PEDIDOS}/">🎁 Una partida a medida</a> ·
          <a href="${pre}como-se-juega/">Reglas y preguntas frecuentes</a></p>
      </aside>
    </div>

${pie()}`;
}

function paginaFiestas(){
  const pre = "../";
  const ruta = `${FIESTAS}/`;
  const nombre = (id)=> sinEmoji(GENRES.find(g=> g.id === id).name);
  const titulo = "Juego para las fiestas: Navidad, Año Nuevo y juntadas en familia · En una nota";
  const descripcion = "Un juego para la mesa de Navidad, la previa de Año Nuevo o cualquier juntada: suena un segundo de una canción y hay que seguir cantando. Para todas las edades, con un solo celular, gratis.";
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "¿Qué juego hacer en Navidad o Año Nuevo con la familia?",
        acceptedAnswer: { "@type": "Answer", text: "En una nota es un juego musical para jugar por equipos con un solo celular o la tele: suena un segundo de una canción y el que grita “¡YO!” primero tiene que seguir cantándola. Hay canciones para todas las edades: clásicos de los 80 y 90, folklore, infantiles, Disney, cumbia y más." } },
      { "@type": "Question", name: "¿Cuántas personas pueden jugar?",
        acceptedAnswer: { "@type": "Answer", text: "Las que quieran: se arman equipos y se juega con un solo dispositivo. Si quieren, cada equipo puede usar su celular como pulsador para saber quién llegó primero." } },
      { "@type": "Question", name: "¿Se puede jugar en la tele?",
        acceptedAnswer: { "@type": "Answer", text: "Sí. Se abre enunanota.com.ar en el navegador de la tele, o se transmite la pantalla del celular o la compu. No hay que instalar nada." } },
    ],
  };
  return `${cabeza({ titulo, descripcion, ruta, ogTitulo: "Un juego para las fiestas · En una nota", jsonld })}
<body>
${barra(pre)}

  <main class="wrap app">
    <div class="hdr">
      <a class="back" href="${pre}" onclick="return volverAtras()" aria-label="Volver">‹</a>
      <h1 class="hdr-t"><small>Navidad, Año Nuevo y juntadas</small>Un juego para las fiestas</h1>
    </div>

    <div class="ayuda">
      <div class="ayuda-main">
        <p class="ayuda-intro">Para la sobremesa de Navidad, la previa de Año Nuevo o cualquier juntada larga: suena
          <b>un segundo</b> de una canción, se corta y el equipo que grita <b>“¡YO!”</b> primero tiene que seguir cantándola.
          Se juega con <b>un solo celular</b> (o la tele) para toda la mesa, gratis y sin instalar nada.</p>

        <section class="bloque" aria-labelledby="t-mesas">
          <h2 class="bloque-t" id="t-mesas"><span aria-hidden="true">🎄</span> Armalo según quién está en la mesa</h2>
          <div class="combos">
${COMBOS.map(c=> `            <a class="tarjeta" href="${alJuego(pre, c.generos)}">
              <span class="grow"><span class="eyebrow">${esc(c.titulo)}</span>
                <span class="tarjeta-t">${c.generos.map(nombre).map(esc).join(" + ")}</span>
                <span class="tarjeta-d">${esc(c.d)}</span></span>
              <span class="play-dot" aria-hidden="true">▶</span>
            </a>`).join("\n")}
          </div>
        </section>

        <section class="bloque" aria-labelledby="t-como">
          <h2 class="bloque-t" id="t-como"><span aria-hidden="true">👥</span> Cómo se juega</h2>
          ${comoSeJuega}
        </section>

        <section class="bloque bloque-card" aria-labelledby="t-tips">
          <h2 class="bloque-t" id="t-tips"><span aria-hidden="true">💡</span> Para que salga mejor</h2>
          <ul>
            <li><b>En la tele se ve y se escucha mejor:</b> abrí la página en el navegador de la tele o transmití la pantalla.</li>
            <li><b>¿Discusiones por quién gritó primero?</b> Cada equipo puede entrar con su celular y usarlo de pulsador: el juego dice quién llegó antes.</li>
            <li><b>Los nombres de los equipos se guardan:</b> la revancha arranca en un toque.</li>
            <li><b>Si son muchos,</b> activen que errar reste un punto: nadie arriesga a lo loco.</li>
          </ul>
        </section>
      </div>

      <aside class="ayuda-side">
        <div class="cta-card">
          <div class="bloque-t">¿Arrancamos?</div>
          <a class="btn mag big" href="${pre}">▶ ¡A jugar!</a>
          <button type="button" class="btn ghost big" onclick="shareGame('${FIESTAS}')">📲 Pasáselo al grupo de la familia</button>
        </div>
        <p class="ayuda-mas">¿Es un cumpleaños o un evento? <a href="${pre}${PEDIDOS}/">Te armo una partida a medida</a>.</p>
        <h2 class="bloque-t lista-t"><span aria-hidden="true">🥗</span> Todos los géneros</h2>
        ${listaGeneros(pre, null)}
      </aside>
    </div>

${pie()}`;
}

// Pedidos de partidas a medida: qué se arma y un formulario (Netlify Forms, como
// los comentarios). Se paga el armado y la ayuda, nunca escuchar las canciones:
// el juego y armar una lista propia siguen siendo gratis, y la página lo dice.
function paginaPedidos(){
  const pre = "../";
  const ruta = `${PEDIDOS}/`;
  const titulo = "Juego de canciones personalizado para cumpleaños, casamientos y empresas · En una nota";
  const descripcion = "Una partida de En una nota a medida para tu cumpleaños, casamiento o evento de empresa: elijo con vos las canciones y te ayudo a dejar todo listo. Contame qué festejan.";
  const preguntas = [
    ["¿Cuánto sale?", "Depende de cuántas canciones quieras y de cuánta ayuda necesites. Contame qué festejan y te paso el precio antes de armar nada. Preguntar no te compromete."],
    ["¿Con cuánta anticipación lo pido?", "Si podés, una semana antes, así llegás a probarla con tiempo. Si es para antes, escribime igual y te digo si llego."],
    ["¿Qué hace falta para jugar?", "Un celular, una compu o una tele con internet y un parlante. No hay que instalar nada."],
    ["¿Puedo armarla yo gratis?", "Sí. En Mis canciones cargás tu lista con links de YouTube y la compartís, sin pagar. Esto es para el que prefiere recibirla lista."],
  ];
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map(([name, text])=> ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return `${cabeza({ titulo, descripcion, ruta, ogTitulo: "Una partida a medida para tu fiesta · En una nota", jsonld })}
<body>
${barra(pre)}

  <main class="wrap app">
    <div class="hdr">
      <a class="back" href="${pre}" onclick="return volverAtras()" aria-label="Volver">‹</a>
      <h1 class="hdr-t"><small>Cumpleaños, casamientos y empresas</small>Una partida a medida</h1>
    </div>

    <div class="ayuda ayuda-pedido">
      <div class="ayuda-main">
        <p class="ayuda-intro">Las canciones del que cumple, las del viaje de egresados, las que bailaron los novios.
          Contame qué festejan y <b>te armo la partida con esas canciones</b>, lista para jugar.</p>
        <a class="btn mag big pedido-ir" href="#pedido">Pedir mi partida</a>

        <ul class="resumen">
          <li><span aria-hidden="true">🎵</span><b>La lista, a tu gusto</b>Elegimos juntos las canciones según la gente y el festejo.</li>
          <li><span aria-hidden="true">📲</span><b>Te llega por link</b>Con el nombre de tu festejo. Lo abrís y las canciones ya están.</li>
          <li><span aria-hidden="true">🙋</span><b>Te ayudo a prepararla</b>Los equipos, la tele y los celulares como pulsadores.</li>
        </ul>

        <section class="bloque" aria-labelledby="t-como">
          <h2 class="bloque-t" id="t-como"><span aria-hidden="true">📝</span> Cómo es</h2>
          <ol class="reglas">
            <li><b>Me contás</b>Completás el formulario con lo que ya sepas.</li>
            <li><b>Te respondo</b>Te escribo con las ideas y el precio. Ahí decidís.</li>
            <li><b>La armo</b>Busco las canciones y las pruebo una por una.</li>
            <li><b>La jugás</b>Te mando el link antes, para que la pruebes con tiempo.</li>
          </ol>
        </section>

        <section class="bloque" aria-labelledby="t-preguntas">
          <h2 class="bloque-t" id="t-preguntas"><span aria-hidden="true">💬</span> Preguntas</h2>
          <div class="list">
${preguntas.map(([q, a])=> `            <details class="list-det">
              <summary class="list-row"><span>${esc(q)}</span><span class="ch" aria-hidden="true">›</span></summary>
              <p class="faq-a">${esc(a)}</p>
            </details>`).join("\n")}
          </div>
        </section>
      </div>

      <aside class="ayuda-side" id="pedido">
        <div class="cta-card">
          <h2 class="bloque-t">Contame qué festejan</h2>
          <!-- Netlify Forms: el markup viaja en el HTML del deploy. Lo manda src/pedido.js -->
          <form name="partidas-personalizadas" method="POST" data-netlify="true" netlify-honeypot="bot-field" class="pedido" id="pedido-form">
            <input type="hidden" name="form-name" value="partidas-personalizadas" />
            <p class="hp"><label>No completar: <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
            <label>Tu nombre
              <input type="text" name="nombre" maxlength="60" autocomplete="name" required /></label>
            <label>Tu WhatsApp o tu mail
              <input type="text" name="contacto" maxlength="120" required aria-describedby="pedido-nota" /></label>
            <label>Qué festejan
              <select name="evento" required>
                <option value="">Elegí una opción</option>
                <option>Cumpleaños</option>
                <option>Casamiento</option>
                <option>Fiesta de quince</option>
                <option>Evento de empresa</option>
                <option>Bar o noche de juegos</option>
                <option>Otro</option>
              </select></label>
            <div class="pedido-dos">
              <label><span>Fecha <small>(opcional)</small></span>
                <input type="date" name="fecha" /></label>
              <label><span>Cuántos son <small>(opcional)</small></span>
                <input type="number" name="personas" min="2" max="5000" inputmode="numeric" /></label>
            </div>
            <label><span>Qué te imaginás <small>(opcional)</small></span>
              <textarea name="mensaje" rows="4" maxlength="2000" placeholder="Por ejemplo: cumple 40 de mi hermana, fanática de los 90"></textarea></label>
            <button class="btn mag big" type="submit">Pedir mi partida</button>
            <p class="pedido-nota" id="pedido-nota">Uso tu contacto solo para responderte. <a href="${pre}privacidad/">Privacidad</a></p>
          </form>
          <p class="feedback-state" id="pedido-estado" role="status"></p>
        </div>
      </aside>
    </div>

${pie("pedido")}`;
}

// { "ruta/index.html": html }
export function paginas(){
  const out = {};
  out[`${HUB}/index.html`] = paginaHub();
  out[`${FIESTAS}/index.html`] = paginaFiestas();
  out[`${PEDIDOS}/index.html`] = paginaPedidos();
  GENRES.forEach(g=>{
    if(!GEN[g.id]) throw new Error(`Falta el género "${g.id}" en scripts/paginas.mjs (GEN)`);
    out[`${HUB}/${GEN[g.id].slug}/index.html`] = paginaGenero(g);
  });
  return out;
}

// Las direcciones públicas, para el sitemap y el test
export const rutas = ()=> Object.keys(paginas()).map(f=> SITIO + f.replace(/index\.html$/, ""));

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  const verificar = process.argv.includes("--verificar");
  const viejas = [];
  for(const [archivo, html] of Object.entries(paginas())){
    const destino = join(RAIZ, archivo);
    let actual = null;
    // sin \r: en Windows git puede bajar los archivos con CRLF
    try{ actual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n"); }catch(_){}
    if(actual === html) continue;
    if(verificar){ viejas.push(archivo); continue; }
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, html);
    console.log("escrita", archivo);
  }
  if(verificar && viejas.length){
    console.error("Estas páginas no coinciden con src/data.js. Corré: node scripts/paginas.mjs\n  " + viejas.join("\n  "));
    process.exit(1);
  }
  if(verificar) console.log("Páginas al día");
}
