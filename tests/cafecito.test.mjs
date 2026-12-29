import test from "node:test";
import assert from "node:assert/strict";

globalThis.window = globalThis.window || {};
globalThis.location = globalThis.location || { hostname: "localhost", search: "", href: "http://localhost/" };
const { tocaPedir, cafeMini, cafePulsador, cuentaVisto, esDelFinal } = await import("../src/cafecito.js");

test("en la partida se pide cada 5 canciones, menos en la última", ()=>{
  const pide = (total)=> Array.from({ length: total }, (_, i)=> i + 1).filter(n=> tocaPedir(n, n === total));
  assert.deepEqual(pide(10), [5]);
  assert.deepEqual(pide(20), [5, 10, 15]);
  assert.deepEqual(pide(4), []);
});

test("los dos botones de la pantalla final van juntos", ()=>{
  assert.ok(esDelFinal("final") && esDelFinal("final_mp"));
  assert.ok(!esDelFinal("inicio"));
});

test("el visto se cuenta una vez, no por cada botón", ()=>{
  assert.ok(cuentaVisto("pulsador") && cuentaVisto("inicio"));
  assert.ok(!cuentaVisto("pulsador_mp") && !cuentaVisto("final_mp") && !cuentaVisto("final"));
});

test("el pulsador ofrece Mercado Pago y Cafecito", ()=>{
  assert.match(cafePulsador(), /mpago\.la[^>]*data-cafecito="pulsador_mp"/);
  assert.match(cafePulsador(), /cafecito\.app[^>]*data-cafecito="pulsador"/);
});

test("el link dice de qué lugar salió", ()=>{
  assert.match(cafeMini("partida", "x"), /data-cafecito="partida"/);
});
