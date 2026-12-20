import test from "node:test";
import assert from "node:assert/strict";

globalThis.window = globalThis.window || {};
globalThis.location = globalThis.location || { hostname: "localhost", search: "", href: "http://localhost/" };
const { tocaPedir, cafeMini } = await import("../src/cafecito.js");

test("en la partida se pide cada 5 canciones, menos en la última", ()=>{
  const pide = (total)=> Array.from({ length: total }, (_, i)=> i + 1).filter(n=> tocaPedir(n, n === total));
  assert.deepEqual(pide(10), [5]);
  assert.deepEqual(pide(20), [5, 10, 15]);
  assert.deepEqual(pide(4), []);
});

test("el link dice de qué lugar salió", ()=>{
  assert.match(cafeMini("partida", "x"), /data-cafecito="partida"/);
});
