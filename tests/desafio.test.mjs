import test from "node:test";
import assert from "node:assert/strict";

// GET /api/desafio con la base simulada: cuánto lo guarda la CDN.
process.env.DATABASE_URL = "postgresql://u:c@ejemplo.test/db";
const { default: api } = await import("../servidor/api.mjs");

async function pedir(t, ahora, dia){
  t.mock.timers.enable({ apis: ["Date"], now: new Date(ahora) });
  t.mock.method(globalThis, "fetch", async ()=> Response.json({
    command: "SELECT", rowCount: 1,
    fields: ["dia", "videos", "inicios"].map(name=> ({ name, dataTypeID: 25 })),
    rows: [[dia, "{a}", "{60}"]],
  }));
  const r = await api(new Request("https://ejemplo.test/api/desafio"));
  assert.equal(r.status, 200);
  assert.equal((await r.json()).dia, dia);
  // Las dos CDN lo guardan el mismo tiempo
  const seg = (h)=> (r.headers.get(h) || "").match(/s-maxage=\d+$/)?.[0] || null;
  assert.equal(seg("Vercel-CDN-Cache-Control"), seg("Netlify-CDN-Cache-Control"));
  return seg("Netlify-CDN-Cache-Control");
}

test("el desafío queda en la CDN hasta la medianoche de la Argentina", async (t)=>{
  assert.match(await pedir(t, "2026-12-28T15:00:00Z", "2026-12-28"), /s-maxage=43195$/);
});
test("después de las 21 (ya es mañana en UTC) sigue valiendo el día argentino", async (t)=>{
  assert.match(await pedir(t, "2026-12-29T02:00:00Z", "2026-12-28"), /s-maxage=3595$/);
});
test("en los últimos segundos del día no se guarda", async (t)=>{
  assert.equal(await pedir(t, "2026-12-29T02:59:57Z", "2026-12-28"), null);
});
test("el de ayer, recién pasada la medianoche, no se guarda", async (t)=>{
  assert.equal(await pedir(t, "2026-12-29T03:00:01Z", "2026-12-28"), null);
});
