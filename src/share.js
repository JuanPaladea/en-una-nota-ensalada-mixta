// Compartir el link del juego. Lo usan el inicio, el final de la partida y la
// página de Cómo se juega, por eso vive aparte de main.js.
import { track } from "./analytics.js";

export const SHARE_URL = "https://enunanota.com.ar/";

// Marca el link con lo que se compartió (?de=resultado-grupo, ?de=duelo…).
// analytics.js lo convierte en la campaña de la visita: sin esto, la gente que
// llega desde un link mandado por WhatsApp cae en "Directo" y no se sabe
// cuánto trae compartir. Va corto a propósito: los utm_ largos se ven en el chat.
export function conOrigen(url, de){
  return url + (url.includes("?") ? "&" : "?") + "de=" + de;
}
const SHARE_TEXT = "🎤 En una nota · Ensalada mixta: suena 1 segundo de una canción y tenés que seguir cantando la que sigue. Gratis, sin instalar nada:";

// desde: en qué página se tocó, para distinguirlo en Analytics
export async function shareGame(desde){
  track("compartir", desde ? { que: "link", desde } : { que: "link" });
  const url = conOrigen(SHARE_URL, "link");
  if(navigator.share){
    try{ await navigator.share({ title:"En una nota · Ensalada mixta", text:SHARE_TEXT, url }); return; }
    catch(e){ if(e && e.name === "AbortError") return; }
  }
  try{
    await navigator.clipboard.writeText(SHARE_TEXT + " " + url);
    alert("¡Link copiado! Pegalo en el grupo y jueguen todos 🎶");
  }catch(e){
    prompt("Copiá el link y compartilo:", url);
  }
}
