// Medición de uso con Google Analytics 4.
//
// Search Console cuenta cuánta gente nos encuentra en Google; esto cuenta qué
// hace después: cuántos arrancan una partida, cuántas canciones escuchan,
// cuántos llegan al final y cuántos comparten. Sin ID configurado no se carga
// ni un byte de Google.
//
// El ID sale de la propiedad en analytics.google.com (Administrar → Flujos de
// datos → Web). Vaciarlo acá apaga la medición por completo.
const GA_ID = "G-HM46QH4KBQ";

// En desarrollo no se mide: si no, las pruebas propias ensucian los números.
const enDesarrollo = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const activo = Boolean(GA_ID) && !enDesarrollo;

// Las partidas propias en el sitio publicado tampoco tienen que contar. Entrando
// una vez con ?interno=1 este navegador queda marcado (con ?interno=0 se
// desmarca) y sus eventos viajan con traffic_type=internal, que el filtro
// "Internal Traffic" de la propiedad descarta. Va por navegador y no por IP
// porque la IP de casa cambia y la del celular también.
const MARCA_INTERNO = "enunanota_interno";
function esInterno(){
  try{
    const q = new URLSearchParams(location.search).get("interno");
    if(q === "1") localStorage.setItem(MARCA_INTERNO, "1");
    if(q === "0") localStorage.removeItem(MARCA_INTERNO);
    return localStorage.getItem(MARCA_INTERNO) === "1";
  }catch(_){ return false; }
}

// Los links que se mandan desde el juego llevan ?de=… (share.js): qué se
// compartió. Se pasa a GA como si fueran utm_, así esas visitas salen con
// fuente "compartido" y campaña "resultado-grupo", "duelo", etc., en vez de
// mezclarse con las que escriben la dirección. La dirección se toma acá,
// antes de que main.js limpie la barra.
export function paginaConOrigen(href){
  try{
    const u = new URL(href);
    const de = u.searchParams.get("de");
    if(!de || !/^[a-z-]{1,24}$/.test(de)) return null;
    u.searchParams.delete("de");
    u.searchParams.set("utm_source", "compartido");
    u.searchParams.set("utm_medium", "social");
    u.searchParams.set("utm_campaign", de);
    return u.href;
  }catch(_){ return null; }
}

if(activo){
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  const config = esInterno() ? { traffic_type: "internal" } : {};
  const pagina = paginaConOrigen(location.href);
  if(pagina) config.page_location = pagina;
  window.gtag("config", GA_ID, config);
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?" + new URLSearchParams({ id: GA_ID });
  document.head.appendChild(s);
}

// Registra un evento. Si la medición está apagada — desarrollo, sin ID, o un
// bloqueador de anuncios que se comió el script — no hace nada: medir nunca
// puede romper el juego.
export function track(evento, props){
  // En desarrollo se ven por consola, así se puede comprobar que disparan.
  if(enDesarrollo){ console.debug("[analytics]", evento, props || {}); return; }
  if(!activo || typeof window.gtag !== "function") return;
  try{ window.gtag("event", evento, props || {}); }catch(_){}
}

// Lo mismo, para cuando la página se está cerrando: va por sendBeacon, que el
// navegador termina de mandar aunque la pestaña ya no exista.
export function trackAlSalir(evento, props){
  track(evento, { ...(props || {}), transport_type: "beacon" });
}

// El ID de la cuenta (el de la base, un número al azar que no dice quién es):
// con él GA4 junta en una sola persona lo que hace en el celular y en la compu.
// Sin sesión va null, que lo borra para los eventos que siguen.
export function usuarioAnalytics(id){
  if(enDesarrollo){ console.debug("[analytics] user_id", id); return; }
  if(!activo || typeof window.gtag !== "function") return;
  try{ window.gtag("set", { user_id: id || null }); }catch(_){}
}

// Propiedades de usuario: viajan con todos los eventos que siguen, así cualquier
// informe se puede partir por ellas (por ejemplo, con cuenta y sin cuenta). En
// la propiedad hay que darlas de alta como dimensiones de alcance "Usuario".
export function propiedadesUsuario(props){
  if(enDesarrollo){ console.debug("[analytics] usuario", props); return; }
  if(!activo || typeof window.gtag !== "function") return;
  try{ window.gtag("set", "user_properties", props); }catch(_){}
}
