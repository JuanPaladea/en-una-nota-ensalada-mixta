// Partidas a medida: un link (?partida=…) que abre Armar partida con la
// playlist de un festejo ya puesta. Las canciones vienen de la base (la misma
// tabla de las listas compartidas) cada vez que se abre: en el navegador no se
// guarda nada, así que el link anda igual en cualquier aparato. No se muestran
// los títulos, para que también pueda jugar quien lo abre.
//
// Acá están los datos y lo que se muestra; la partida la lleva main.js.
import { api } from "./api.js";
import { esc, songKey } from "./utils.js";

export const esCodigoMedida = (c)=> typeof c === "string" && /^[a-z0-9]{8}$/.test(c);

// Lo que manda la base → { codigo, estado:"lista", nombre, canciones }, o null.
// yt va en null como en las canciones propias: así Un jugador no suma al
// ranking (las canciones ya las eligió alguien).
export function armarMedida(codigo, l){
  if(!l || !Array.isArray(l.canciones)) return null;
  const vistos = new Set(), canciones = [];
  l.canciones.forEach(c=>{
    if(!Array.isArray(c) || !c[0] || !/^[\w-]{11}$/.test(c[2]) || vistos.has(c[2])) return;
    vistos.add(c[2]);
    // La clave va por video: dos canciones pueden llamarse igual
    canciones.push({ t: String(c[0]), a: String(c[1] || ""), gid: "medida", yt: null, id: c[2], key: songKey("medida", c[2]) });
  });
  return canciones.length ? { codigo, estado: "lista", nombre: String(l.nombre || "Tu partida"), canciones } : null;
}

// Nunca tira: estado "lista", "no" (ese código no existe) o "error" (sin red)
export async function traerMedida(codigo){
  try{ return armarMedida(codigo, await api("/lista?codigo=" + codigo)) || { codigo, estado: "no", canciones: [] }; }
  catch(_){ return { codigo, estado: "error", canciones: [] }; }
}

// En Armar partida, en el lugar de los géneros. retomar: el botón de la
// partida que se cortó, si era de esta misma playlist.
export function medidaHtml(m, retomar = ""){
  if(m.estado === "cargando") return `<div class="medida" role="status"><p class="cargando">Abriendo tu partida…</p></div>`;
  if(m.estado !== "lista"){
    const no = m.estado === "no";
    return `<div class="medida" role="status">
      <p class="medida-t">${no ? "No encontramos esa partida" : "No pudimos abrir tu partida"}</p>
      <p class="medida-d">${no ? "Puede que el link esté incompleto. Abrilo de nuevo desde el mensaje que te llegó." : "Revisá la conexión y probá de nuevo."}</p>
      ${no ? "" : `<button type="button" class="btn cyan" onclick="abrirMedida('${m.codigo}')">Probar de nuevo</button>`}
      <button type="button" class="linkish" onclick="irA('jugar')">Ir al juego</button>
    </div>`;
  }
  const n = m.canciones.length;
  return `<div class="medida">
      <span class="medida-ic" aria-hidden="true">🎁</span>
      <span class="eyebrow">Partida a medida</span>
      <h3 class="medida-t">${esc(m.nombre)}</h3>
      <p class="medida-d"><b>${n} ${n === 1 ? "canción elegida" : "canciones elegidas"}</b> para ustedes. No te mostramos cuáles, así jugás vos también.</p>
    </div>${retomar}
    <button type="button" class="linkish medida-otra" onclick="elegirModo()">Jugar con otras playlists</button>`;
}

// En el inicio, para volver a ella sin buscar el link
export function tarjetaMedidaHtml(m){
  if(!m || m.estado !== "lista") return "";
  return `<button type="button" class="tarjeta desafio" onclick="abrirMedida('${m.codigo}')">
      <span class="desafio-ic" aria-hidden="true">🎁</span>
      <span class="grow">
        <span class="eyebrow">Tu partida a medida</span>
        <span class="tarjeta-t">${esc(m.nombre)}</span>
      </span>
      <span class="play-dot" aria-hidden="true">▶</span>
    </button>`;
}
