import test from "node:test";
import assert from "node:assert/strict";

// POST /api/sala/estado con la base simulada: la espera va en la base, en una
// sola consulta (cada una le cuesta CPU a la función).
process.env.DATABASE_URL = "postgresql://u:c@ejemplo.test/db";
const { default: api } = await import("../servidor/api.mjs");

const CLAVE = "11111111-1111-4111-8111-111111111111";
async function preguntar(t, datos, estado){
  const consultas = [];
  t.mock.method(globalThis, "fetch", async (_, op)=>{
    consultas.push(JSON.parse(op.body));
    return Response.json({ command: "SELECT", rowCount: 1, fields: [{ name: "r", dataTypeID: 3802 }],
      rows: [[estado && JSON.stringify(estado)]] });
  });
  const r = await api(new Request("https://ejemplo.test/api/sala/estado", {
    method: "POST", headers: { origin: "https://ejemplo.test", "Content-Type": "application/json" }, body: JSON.stringify(datos),
  }));
  return { cuerpo: await r.json(), consultas };
}

test("con esperar hace una sola consulta, y la base espera 8 segundos", async (t)=>{
  const { cuerpo, consultas } = await preguntar(t, { codigo: "ABCD", clave: CLAVE, esperar: true }, { abierta: true, primero: null });
  assert.deepEqual(cuerpo, { abierta: true, primero: null });
  assert.equal(consultas.length, 1);
  assert.deepEqual(consultas[0].params.map(String), ["ABCD", CLAVE, "8000"]);
});

test("sin esperar contesta al toque, y sin sala devuelve null", async (t)=>{
  const { cuerpo, consultas } = await preguntar(t, { codigo: "ABCD", clave: CLAVE }, null);
  assert.equal(cuerpo, null);
  assert.equal(String(consultas[0].params[2]), "0");
});

test("un código o una clave mal escritos no llegan a la base", async (t)=>{
  const { cuerpo, consultas } = await preguntar(t, { codigo: "abc", clave: CLAVE, esperar: true }, null);
  assert.equal(cuerpo, null);
  assert.equal(consultas.length, 0);
});
