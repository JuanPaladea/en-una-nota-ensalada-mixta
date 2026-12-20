// Pulsadores: con amigos, cada equipo toca "¡YO!" en su celular.
//
// El que maneja la partida abre una sala (un código de 4 letras) y los demás
// entran desde su celular con ?sala=CÓDIGO, eligen equipo y les queda un botón
// gigante. Gana el primero que llega a la base (public.sala_pulsar), no el
// que el dueño de casa cree haber escuchado antes.
//
// No hay conexión en tiempo real: los celulares solo avisan cuando tocan, y la
// respuesta les dice si llegaron primeros (los equipos los piden al entrar y
// cuando se vuelve a mirar la pantalla). El único que
// pregunta es el que maneja la partida, y solo mientras hay una canción
// sonando o esperando que alguien arriesgue: cada pregunta espera en el
// servidor hasta que alguien pulse (ver POST /sala/estado en la API).
import { api, apiSuave } from "./api.js";
import { esc } from "./utils.js";
import { track } from "./analytics.js";
import { cafeMini, mirarCafecitos } from "./cafecito.js";
import { animar, calmo, entrar, temblar } from "./motion.js";

export const LINK_SALA = "https://enunanota.com.ar/?sala=";

/* ============================================================
   EL QUE MANEJA LA PARTIDA
   ============================================================ */
const SS_SALA = "eun_sala_v1";      // la sala, para que sobreviva a recargar la página
const SALA_VENCE_MS = 12 * 60 * 60 * 1000;   // lo que duran en la base (sala_crear)
const PAUSA_MS = 5 * 60 * 1000;     // sin que nadie toque, se deja de preguntar
const MAX_LUGARES = 12;

// { codigo, clave, lugares, total, cuando }. Cada equipo tiene un lugar fijo en
// la sala, que es lo que elige el celular: lugares[i] es el del equipo i de la
// partida. Si se quita un equipo su lugar queda vacío, así los que siguen no se
// corren y cada celular sigue siendo del equipo que eligió.
let sala = null;
let escucha = null;     // el timeout de la próxima pregunta
let sincro = null;      // el timeout para mandar los nombres mientras se escriben
let abierta = false;    // la base tiene los pulsadores abiertos (hasta que se le avisa que cierre)
let limpia = true;      // la base no recuerda a nadie de una canción anterior

export const salaActual = ()=> sala;

function guardar(){
  const { codigo, clave, lugares, total, cuando } = sala;
  try{ sessionStorage.setItem(SS_SALA, JSON.stringify({ codigo, clave, lugares, total, cuando })); }catch(_){}
}
function olvidar(){
  dejarDeEscuchar();
  clearTimeout(sincro);
  sala = null; abierta = false; limpia = true;
  try{ sessionStorage.removeItem(SS_SALA); }catch(_){}
}

// Los avisos a la base van de a uno y en orden: un "cerrar" que se demora no
// puede llegar después del "abrir" que le sigue. Devuelve lo que contestó la
// base (false: la sala ya no existe) o null si no llegó.
let cola = Promise.resolve();
function avisar(datos){
  const { codigo, clave } = sala;
  return (cola = cola.then(()=> apiSuave("/sala/ronda", { codigo, clave, ...datos })));
}

// Abre la sala con esos equipos. Devuelve el código, o null si no se pudo.
export async function abrirSala(equipos){
  const r = await apiSuave("/sala/crear", { equipos });
  if(!r || !r.codigo) return null;
  sala = { codigo: r.codigo, clave: r.clave, lugares: equipos.map((_, i)=> i), total: equipos.length, cuando: Date.now() };
  abierta = false; limpia = true;
  guardar();
  // Los eventos de la sala llevan el código: en GA, contando celulares distintos
  // con accion=entrar por código, sale cuántos dispositivos juegan en cada sala.
  track("sala", { accion: "abrir", equipos: equipos.length, sala: sala.codigo });
  return sala.codigo;
}
export function cerrarSala(){
  if(sala && abierta) avisar({ abierta: false });
  olvidar();
}
// Se recargó la página: la sala sigue siendo esta, con los celulares adentro.
// La ronda que había quedado abierta se cierra, porque esa canción ya no suena.
// alPerder: la sala ya no existe en la base.
export function recuperarSala(alPerder){
  let g = null;
  try{ g = JSON.parse(sessionStorage.getItem(SS_SALA)); }catch(_){}
  if(!g || !g.codigo || !g.clave || !Array.isArray(g.lugares) || !Number.isInteger(g.total)
    || Date.now() - (g.cuando || 0) > SALA_VENCE_MS) return false;
  const s = sala = g;
  abierta = false; limpia = true;
  avisar({ abierta: false, limpiar: true }).then(r=>{
    if(r === false && sala === s){ olvidar(); if(alPerder) alPerder(); }
  });
  return true;
}

/* ---- Los equipos y sus lugares ---- */
// Un lugar para cada equipo: los nuevos van al final. Con los 12 usados se
// aprovecha uno vacío; si no hay, -1 (ese equipo se elige en la pantalla).
function acomodar(cuantos){
  const l = sala.lugares;
  while(l.length < cuantos){
    if(sala.total < MAX_LUGARES) l.push(sala.total++);
    else l.push(Array.from({ length: MAX_LUGARES }, (_, n)=> n).find(n=> !l.includes(n)) ?? -1);
  }
  l.length = cuantos;
  guardar();
}
// Los equipos como los espera la base: por lugar, con null en los vacíos, que
// además van como excluidos para que nadie gane con un equipo que ya no está.
function plantel(equipos){
  acomodar(equipos.length);
  const lista = Array(sala.total).fill(null);
  sala.lugares.forEach((l, i)=>{ if(l >= 0) lista[l] = equipos[i]; });
  return { equipos: lista, excluidos: lista.flatMap((n, l)=> n === null ? [l] : []) };
}
// Cambiaron los equipos mientras se arma la partida: la base tiene que saberlo
// antes de la primera canción, para que el que entra elija de la lista de ahora.
// Espera un momento para no mandar cada letra.
export function cambiaronEquipos(equipos){
  if(!sala) return;
  clearTimeout(sincro);
  sincro = setTimeout(()=>{
    if(sala && !abierta) avisar({ abierta: false, limpiar: true, ...plantel(equipos) });
  }, 500);
}
export function quitarDeSala(i){
  if(!sala) return;
  sala.lugares.splice(i, 1);
  guardar();
}
// Para retomar una partida: qué lugar tenía cada equipo, que después de recargar
// puede no ser el de los equipos que quedaron en Armar partida.
export function lugaresDeSala(cuantos){
  if(!sala) return null;
  acomodar(cuantos);
  return { codigo: sala.codigo, lugares: [...sala.lugares] };
}
export function ponerLugares(g){
  if(!sala || !g || g.codigo !== sala.codigo || !Array.isArray(g.lugares)) return;
  sala.lugares = g.lugares.filter(n=> Number.isInteger(n) && n < sala.total);
  guardar();
}

// Empieza a sonar una canción: se puede pulsar. alPulsar(equipo) se llama una
// sola vez, con el índice del equipo que llegó primero. alCortar(): se dejó de
// escuchar sin que nadie toque (pasaron 5 minutos, o la sala ya no existe).
export function abrirPulsadores(equipos, alPulsar, alCortar){
  if(!sala) return;
  dejarDeEscuchar();
  clearTimeout(sincro);       // los nombres van con este aviso
  abierta = true; limpia = false;
  const s = sala;
  const turno = (s.turno = (s.turno || 0) + 1);
  const empezo = Date.now();
  const sigue = ()=> sala === s && s.turno === turno && abierta;
  const abrir = async ()=>{
    const r = await avisar({ abierta: true, ...plantel(equipos) });
    if(!sigue()) return;
    if(r === false){ olvidar(); alCortar(); return; }
    escucha = setTimeout(preguntar, 300);
  };
  // Cada pregunta queda esperando en el servidor hasta que alguien pulse (o
  // unos segundos), así que apenas vuelve sin novedad se hace la siguiente.
  const preguntar = async ()=>{
    if(!sigue()) return;
    const e = await apiSuave("/sala/estado", { codigo: s.codigo, clave: s.clave, esperar: true });
    if(!sigue()) return;
    // Pulsó alguien: se deja de preguntar. La base sigue abierta hasta que
    // main.js cierre la ronda, así a los que llegan después les dice quién ganó.
    // Con la ronda cerrada, el que figura es el de antes: no cuenta.
    if(e && e.abierta && Number.isInteger(e.primero)){
      escucha = null; s.turno++; alPulsar(s.lugares.indexOf(e.primero)); return;
    }
    // Nadie arriesgó en 5 minutos: se cierra también en la base, para que
    // ningún celular crea que llegó primero cuando ya nadie lo mira.
    if(Date.now() - empezo > PAUSA_MS){ cerrarPulsadores(true); alCortar(); return; }
    // La base tiene la ronda cerrada: el aviso de abrirla se perdió. Va de nuevo.
    if(e && !e.abierta){ abrir(); return; }
    // Volvió sin novedad: se pregunta enseguida. Sin respuesta (se cortó la
    // red) se espera un poco.
    escucha = setTimeout(preguntar, e ? 0 : 1500);
  };
  abrir();   // la primera pregunta sale recién cuando la base ya abrió la ronda
}
// Ya eligieron quién canta (o se salteó): nadie más puede pulsar. El que
// ganó lo sigue viendo en su celular hasta que la canción termina, que es
// cuando se llama con limpiar.
export function cerrarPulsadores(limpiar){
  dejarDeEscuchar();
  if(!sala || (!abierta && (!limpiar || limpia))) return;
  abierta = false;
  limpia = Boolean(limpiar);
  avisar({ abierta: false, limpiar: Boolean(limpiar) });
}
function dejarDeEscuchar(){
  if(escucha){ clearTimeout(escucha); escucha = null; }
  if(sala) sala.turno = (sala.turno || 0) + 1;
}

// El cartel de Armar partida con el código, para que se sumen
export function invitacionHtml(codigo){
  return `<div class="sala-inv">
      <span class="eyebrow">Que entren desde su celular</span>
      <span class="sala-cod" aria-label="Código de la sala: ${codigo.split("").join(" ")}">${codigo.split("").map((l, i)=> `<b style="--i:${i}">${l}</b>`).join("")}</span>
      <span class="tarjeta-d">enunanota.com.ar/?sala=${codigo}</span>
      <button type="button" class="btn ghost mini" onclick="compartirSala()">📲 Mandar el link al grupo</button>
    </div>`;
}
export async function compartirSala(){
  if(!sala) return;
  const url = LINK_SALA + sala.codigo;
  const text = "🎤 Entrá desde tu celular para tocar ¡YO! en “En una nota”:";
  track("sala", { accion: "compartir", sala: sala.codigo });
  if(navigator.share){
    try{ await navigator.share({ title: "En una nota · pulsadores", text, url }); return; }
    catch(e){ if(e && e.name === "AbortError") return; }
  }
  try{ await navigator.clipboard.writeText(text + " " + url); alert("¡Link copiado! Pegalo en el grupo."); }
  catch(_){ prompt("Copiá el link y mandalo al grupo:", url); }
}

// Un pitido corto cuando alguien pulsa
let audio = null;
export function pitido(tono = 880, ms = 160){
  try{
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "triangle"; o.frequency.value = tono;
    g.gain.setValueAtTime(0.25, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + ms / 1000);
  }catch(_){}
}

/* ============================================================
   EL CELULAR QUE PULSA
   Una pantalla aparte (#s-pulsador): elegir equipo y el botón.
   ============================================================ */
const SS_EQUIPO = "eun_sala_equipo_v1";   // { codigo, equipo }: al recargar sigue en su equipo
let mia = null;          // { codigo, equipos, equipo }
let enviando = false, vuelve = null;

// El código de ?sala=…, o null. Se saca de la barra.
export function salaDelLink(){
  const q = new URLSearchParams(location.search);
  if(!q.has("sala")) return null;
  const c = (q.get("sala") || "").trim().toUpperCase();
  q.delete("sala");
  const resto = q.toString();
  history.replaceState(history.state, "", location.pathname + (resto ? "?" + resto : "") + location.hash);
  return /^[A-Z]{4}$/.test(c) ? c : "";
}

// Entra a la sala y dibuja la pantalla. Devuelve false si la sala no existe.
export async function entrarASala(codigo){
  const box = document.getElementById("pulsador");
  box.innerHTML = `<p class="cargando">Buscando la sala…</p>`;
  const s = codigo ? await apiSuave("/sala?codigo=" + encodeURIComponent(codigo)) : null;
  if(!s){
    box.innerHTML = `<div class="puls-msg"><b>No encontramos esa sala</b>
      <p>Fijate el código en la pantalla del que maneja la partida. Las salas duran unas horas.</p>
      <button type="button" class="btn mag big" onclick="salaDespues()">🗓️ Jugar el desafío del día</button>
      <button type="button" class="btn ghost big" onclick="irA('jugar')">Ir al juego</button></div>`;
    return false;
  }
  mia = { codigo: s.codigo, equipos: s.equipos, equipo: null };
  try{
    const g = JSON.parse(sessionStorage.getItem(SS_EQUIPO));
    if(g && g.codigo === s.codigo && s.equipos[g.equipo]) mia.equipo = g.equipo;
  }catch(_){}
  track("sala", { accion: "entrar", sala: s.codigo });
  pintar();
  // Que la pantalla no se apague con el celular apoyado en la mesa
  try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").catch(()=>{}); }catch(_){}
  return true;
}

function elegirEquipo(i){
  if(!mia) return;
  mia.equipo = i;
  try{ sessionStorage.setItem(SS_EQUIPO, JSON.stringify({ codigo: mia.codigo, equipo: i })); }catch(_){}
  pintar();
}
function cambiarEquipo(){ if(mia){ mia.equipo = null; pintar(); refrescar(); } }

// Los equipos pueden cambiar después de haber entrado (un nombre, uno nuevo, uno
// que se quitó). Se actualiza lo que haya cambiado sin tocar el resto.
function actualizarEquipos(equipos){
  if(!Array.isArray(equipos) || JSON.stringify(equipos) === JSON.stringify(mia.equipos)) return;
  mia.equipos = equipos;
  if(mia.equipo === null){ pintar(); return; }
  if(!equipos[mia.equipo]){
    mia.equipo = null;
    pintar("Tu equipo ya no está en la partida");
    return;
  }
  const el = document.getElementById("puls-eq");
  if(el && el.textContent !== equipos[mia.equipo]){ el.textContent = equipos[mia.equipo]; entrar(el, 4); }
}
async function refrescar(){
  if(!mia) return;
  const m = mia;
  const s = await apiSuave("/sala?codigo=" + encodeURIComponent(m.codigo));
  if(s && mia === m && document.getElementById("pulsador").childElementCount) actualizarEquipos(s.equipos);
}
// Al volver a mirar el celular, que los equipos sean los de ahora
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) refrescar(); });

function pintar(aviso){
  const box = document.getElementById("pulsador");
  if(mia.equipo === null){
    box.innerHTML = `<p class="hola"><small>Sala ${mia.codigo}</small>¿De qué equipo sos?</p>
      ${aviso ? `<p class="puls-estado" id="puls-aviso" role="status">${esc(aviso)}</p>` : ""}
      <div class="teamgrid puls-equipos">${mia.equipos.map((n, i)=> !n ? "" :
        `<button type="button" class="btn lime big" style="--i:${i}" onclick="salaElegir(${i})">${esc(n)}</button>`).join("")}</div>
      <button type="button" class="linkish" onclick="salaRefrescar()">¿No está tu equipo? Actualizar la lista</button>`;
    if(aviso) entrar(document.getElementById("puls-aviso"));
    return;
  }
  box.innerHTML = `<div class="puls-top">
      <span class="pill">Sala ${mia.codigo}</span>
      <button type="button" class="linkish" onclick="salaCambiar()"><span id="puls-eq">${esc(mia.equipos[mia.equipo])}</span> · cambiar</button>
    </div>
    <button type="button" class="puls-btn" id="puls-btn" onclick="salaPulsar()" aria-label="¡Yo! Arriesgar">
      <span class="puls-onda" aria-hidden="true"></span>
      <span class="puls-t">¡YO!</span>
    </button>
    <p class="puls-estado" id="puls-estado" role="status">Tocá cuando sepas cuál es</p>
    <button type="button" class="linkish puls-despues" onclick="salaDespues()">¿Ya terminaron? Jugá vos el desafío del día ›</button>
    ${cafeMini("pulsador", "¿Te gusta el juego? Es gratis y sin anuncios")}`;
  mirarCafecitos(box);
}

// Después de la partida, que este celular juegue por su cuenta: es la gente
// que vino a una juntada y no tenía el juego. Los celulares no se enteran de
// cuándo termina (no preguntan nada), así que si todavía está en una sala se
// confirma antes de dejar el pulsador.
function despues(){
  if(mia && !confirm("¿Ya terminó la partida? Si sigue, tu equipo se queda sin pulsador en este celular.")) return;
  track("sala", { accion: "jugar_despues", sala: mia ? mia.codigo : "" });
  mia = null;
  clearTimeout(vuelve);
  window.irA("jugar");
  window.jugarDesafio();
}

const MENSAJES = {
  primero:  "¡Llegaste primero! A cantar 🎤",
  cerrada:  "Esperá a que suene la canción",
  excluido: "Tu equipo ya arriesgó en esta",
  no:       "La sala ya no existe",
  error:    "No hay conexión. Probá de nuevo",
};
async function pulsar(){
  if(!mia || mia.equipo === null || enviando) return;
  enviando = true;
  const btn = document.getElementById("puls-btn"), est = document.getElementById("puls-estado");
  clearTimeout(vuelve);
  btn.className = "puls-btn";
  // La respuesta al toque es inmediata; el resultado llega con la base
  animar(btn, [{ transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  let r;
  try{ r = await api("/sala/yo", { codigo: mia.codigo, equipo: mia.equipo }); }
  catch(_){ r = { estado: "error" }; }
  enviando = false;
  if(!mia || !document.getElementById("puls-btn")) return;      // cambió de pantalla mientras tanto
  actualizarEquipos(r.equipos);
  if(mia.equipo === null) return;                      // ese equipo ya no está: quedó la lista para elegir otro
  const estado = r.estado || "error";
  btn.classList.add(estado);
  est.textContent = estado === "tarde"
    ? "Llegó antes " + (mia.equipos[r.primero] || "otro equipo")
    : MENSAJES[estado] || MENSAJES.error;
  if(estado === "primero"){
    try{ navigator.vibrate && navigator.vibrate([60, 40, 120]); }catch(_){}
    const onda = btn.querySelector(".puls-onda");
    if(!calmo()) animar(onda, [{ transform: "scale(1)", opacity: 0.55 }, { transform: "scale(1.7)", opacity: 0 }],
      { duration: 700, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  } else if(estado === "tarde" || estado === "excluido"){
    temblar(btn);
  }
  track("sala", { accion: "pulsar", estado, sala: mia.codigo });
  vuelve = setTimeout(()=>{
    const b = document.getElementById("puls-btn"), e = document.getElementById("puls-estado");
    if(b) b.className = "puls-btn";
    if(e) e.textContent = "Tocá cuando sepas cuál es";
  }, estado === "primero" ? 6000 : 2500);
}

Object.assign(window, { salaElegir: elegirEquipo, salaCambiar: cambiarEquipo, salaPulsar: pulsar, salaRefrescar: refrescar, compartirSala, salaDespues: despues });
