import test from "node:test";
import assert from "node:assert/strict";

// POST /api/mensaje con la base y el mail simulados: qué se guarda y qué se avisa.
process.env.DATABASE_URL = "postgresql://u:c@ejemplo.test/db";
process.env.RESEND_API_KEY = "llave";
process.env.AVISOS_PARA = "yo@ejemplo.test";
const { default: api } = await import("../servidor/api.mjs");

const PEDIDO = { "form-name": "partidas-personalizadas", "bot-field": "", nombre: "Ana", contacto: "ana@ejemplo.test",
  evento: "Cumpleaños", fecha: "2027-01-16", personas: "20", mensaje: "Los 90" };

async function mandar(t, datos, { mail = 200, hayLugar = true, suelto = false, origen = "https://ejemplo.test" } = {}){
  const mails = [], consultas = [];
  t.mock.method(console, "error", ()=>{});
  t.mock.method(globalThis, "fetch", async (url, op)=>{
    if(String(url).includes("resend.com")){ mails.push(JSON.parse(op.body)); return new Response("{}", { status: mail }); }
    consultas.push(JSON.parse(op.body));
    return Response.json({ command: "INSERT", rowCount: 1, fields: [{ name: "id", dataTypeID: 20 }], rows: hayLugar ? [["1"]] : [] });
  });
  const r = await api(new Request("https://ejemplo.test/api/mensaje", {
    method: "POST",
    headers: { origin: origen, "Content-Type": suelto ? "application/x-www-form-urlencoded" : "application/json" },
    body: suelto ? new URLSearchParams(datos).toString() : JSON.stringify(datos),
  }));
  return { r, mails, consultas };
}

test("un pedido se guarda y avisa, con respuesta al que lo mandó", async (t)=>{
  const { r, mails, consultas } = await mandar(t, PEDIDO);
  assert.deepEqual(await r.json(), { ok: true });
  assert.equal(consultas.length, 1);
  assert.ok(consultas[0].params.includes(JSON.stringify({ evento: "Cumpleaños", fecha: "2027-01-16", personas: 20 })));
  assert.equal(mails[0].reply_to, "ana@ejemplo.test");
  assert.match(mails[0].text, /Personas: 20/);
});
test("si el mail falla el mensaje igual quedó", async (t)=>{
  const { r } = await mandar(t, PEDIDO, { mail: 500 });
  assert.equal(r.status, 200);
});
test("un comentario no necesita nombre ni mail", async (t)=>{
  const { r, mails } = await mandar(t, { "form-name": "comentarios", mensaje: "¡Falta una!", nombre: "", email: "" });
  assert.equal(r.status, 200);
  assert.equal("reply_to" in mails[0], false);
});
test("lo incompleto, lo de un bot y lo de otro sitio no se guardan", async (t)=>{
  assert.equal((await mandar(t, { ...PEDIDO, contacto: " " })).r.status, 400);
  assert.equal((await mandar(t, { "form-name": "otro", mensaje: "x" })).r.status, 400);
  const bot = await mandar(t, { ...PEDIDO, "bot-field": "spam" });
  assert.equal(bot.consultas.length + bot.mails.length, 0);
  assert.equal((await mandar(t, PEDIDO, { origen: "https://otro.test" })).r.status, 403);
});
test("pasado el tope por hora no avisa", async (t)=>{
  const { r, mails } = await mandar(t, PEDIDO, { hayLugar: false });
  assert.equal(r.status, 429);
  assert.equal(mails.length, 0);
});
test("sin JavaScript responde una página", async (t)=>{
  const { r } = await mandar(t, PEDIDO, { suelto: true });
  assert.match(r.headers.get("content-type"), /text\/html/);
  assert.match(await r.text(), /Ya me llegó/);
});
