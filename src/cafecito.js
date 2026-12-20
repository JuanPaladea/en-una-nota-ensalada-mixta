// Cafecito: los links de "bancá el proyecto" que van sueltos por el juego y la
// medición de cuáles se ven. La tarjeta de la pantalla final la arma
// pedirCafecito() en main.js; las del inicio y Mi cuenta están en index.html.
import { track } from "./analytics.js";

const LINK = "https://cafecito.app/juanpaladea";

// Un renglón con el pedido y a qué suena. desde: el lugar, para medir el clic
// (lo cuenta el escucha de main.js por el data-cafecito).
export const cafeMini = (desde, texto)=>
  `<a class="cafe-mini" href="${LINK}" rel="noopener noreferrer" target="_blank" data-cafecito="${desde}"
    ><span aria-hidden="true">☕</span><span>${texto}</span><b>Invitar</b></a>`;

// En la partida se pide cada tantas canciones, con la canción ya revelada: es
// cuando están todos mirando la pantalla y nadie corre contra el reloj. La
// última no, porque enseguida viene la pantalla final con su tarjeta.
export const CADA = 5;
export const tocaPedir = (cancion, esUltima)=> cancion > 0 && cancion % CADA === 0 && !esUltima;

// cafecito_visto cuando el pedido entra de verdad en la pantalla, una vez por
// lugar y por visita: contra los clics da cuál conviene. El de la pantalla
// final no pasa por acá: tiene su propio evento, con el momento.
const vistos = new Set();
let ojo = null;
export function mirarCafecitos(raiz = document){
  if(!("IntersectionObserver" in window)) return;
  if(!ojo) ojo = new IntersectionObserver(entradas=> entradas.forEach(e=>{
    if(!e.isIntersecting) return;
    ojo.unobserve(e.target);
    const desde = e.target.dataset.cafecito;
    if(vistos.has(desde)) return;
    vistos.add(desde);
    track("cafecito_visto", { desde });
  }), { threshold: .6 });
  raiz.querySelectorAll("a[data-cafecito]").forEach(a=>{
    if(a.dataset.cafecito !== "final" && !vistos.has(a.dataset.cafecito)) ojo.observe(a);
  });
}
