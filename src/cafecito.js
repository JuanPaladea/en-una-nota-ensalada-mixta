// Cafecito: los links de "bancá el proyecto" que van sueltos por el juego y la
// medición de cuáles se ven. La tarjeta de la pantalla final la arma
// pedirCafecito() en main.js; las del inicio y Mi cuenta están en index.html.
import { track } from "./analytics.js";

const LINK = "https://cafecito.app/juanpaladea";
// Link de pago de monto fijo. Está también en la tarjeta final (index.html).
const LINK_MP = "https://mpago.la/2WWkEpV";

// Un renglón con el pedido y a qué suena. desde: el lugar, para medir el clic
// (lo cuenta el escucha de main.js por el data-cafecito).
export const cafeMini = (desde, texto)=>
  `<a class="cafe-mini" href="${LINK}" rel="noopener noreferrer" target="_blank" data-cafecito="${desde}"
    ><span aria-hidden="true">☕</span><span>${texto}</span><b>Invitar</b></a>`;

// En el celular que hace de pulsador, que es de quien lo tiene en la mano: puede
// pagar ahí mismo. Solo los dos botones son links, no el renglón entero, porque
// al lado se toca rápido y sin mirar.
export const cafePulsador = ()=>
  `<div class="cafe-puls">
    <p>¿Te gusta el juego? <b>Es gratis y sin anuncios</b></p>
    <a class="mp" href="${LINK_MP}" rel="noopener noreferrer" target="_blank" data-cafecito="pulsador_mp">$5.000 por Mercado Pago</a>
    <a href="${LINK}" rel="noopener noreferrer" target="_blank" data-cafecito="pulsador">☕ Otro monto</a>
  </div>`;

// En la partida se pide cada tantas canciones, con la canción ya revelada: es
// cuando están todos mirando la pantalla y nadie corre contra el reloj. La
// última no, porque enseguida viene la pantalla final con su tarjeta.
export const CADA = 5;
export const tocaPedir = (cancion, esUltima)=> cancion > 0 && cancion % CADA === 0 && !esUltima;

// Los dos botones de la pantalla final: "final" va a Cafecito y "final_mp" al
// link de $5.000 de Mercado Pago.
export const esDelFinal = (desde)=> desde === "final" || desde === "final_mp";

// Los de Mercado Pago van siempre al lado del de Cafecito: el visto es uno solo
export const cuentaVisto = (desde)=> desde !== "final" && !desde.endsWith("_mp");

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
    if(cuentaVisto(a.dataset.cafecito) && !vistos.has(a.dataset.cafecito)) ojo.observe(a);
  });
}
