// Partidas personalizadas (/partidas-personalizadas/, la arma scripts/paginas.mjs):
// manda el pedido por Netlify Forms sin salir de la página. Sin JavaScript el
// formulario se manda igual, a la manera de siempre.
import "./como-se-juega.js";
import { track } from "./analytics.js";
import { entrar } from "./motion.js";

const form = document.getElementById("pedido-form");
const estado = document.getElementById("pedido-estado");

function decir(texto, clase = ""){
  estado.className = "feedback-state " + clase;
  estado.textContent = texto;
  entrar(estado);
}

// Un mail o un teléfono con al menos 8 números: un dedazo acá y no hay cómo responder
export function contactoValido(v){
  const s = String(v || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || (/^[\d\s()+.-]+$/.test(s) && s.replace(/\D/g, "").length >= 8);
}

if(form){
  const contacto = form.elements.contacto;
  contacto.addEventListener("input", ()=> contacto.setCustomValidity(""));

  // Cuántos lo empiezan, contra cuántos lo mandan
  form.addEventListener("input", ()=> track("pedido", { accion: "empezar" }), { once: true });

  form.addEventListener("submit", async (ev)=>{
    ev.preventDefault();
    const datos = new FormData(form);
    if(datos.get("bot-field")) return;          // lo llenó un bot: no mandamos nada
    if(!contactoValido(datos.get("contacto"))){
      contacto.setCustomValidity("Escribí un mail o un WhatsApp con código de área");
      contacto.reportValidity();
      return;
    }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    decir("Enviando…");
    try{
      const r = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(datos).toString(),
      });
      if(!r.ok) throw new Error("HTTP " + r.status);
      // A Analytics va qué festejan, nunca el nombre ni el contacto
      track("pedido", { accion: "enviado", evento: datos.get("evento") });
      form.hidden = true;
      decir("¡Listo! Ya me llegó tu pedido. Te escribo a " + String(datos.get("contacto")).trim() + ".", "ok");
    }catch(_){
      track("pedido", { accion: "error" });
      decir("No se pudo enviar. Revisá tu conexión y probá de nuevo: lo que escribiste sigue ahí.", "err");
    }finally{
      btn.disabled = false;
    }
  });
}
