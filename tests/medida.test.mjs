// Partidas a medida (?partida=…): lo que llega de la base y lo que se muestra.
import test from "node:test";
import assert from "node:assert/strict";
import { armarMedida, traerMedida, medidaHtml, tarjetaMedidaHtml, esCodigoMedida } from "../src/medida.js";

const LISTA = { nombre: "Fin de <año>", canciones: [["Flaca", "Andrés Calamaro", "UCF9oHXhDMU"], ["Matador", "", "dKJM2ux3bF8"]] };

test("arma la playlist: clave por video y sin yt, para que no sume al ranking", ()=>{
  const m = armarMedida("abcd1234", LISTA);
  assert.equal(m.estado, "lista");
  assert.deepEqual(m.canciones[0], { t: "Flaca", a: "Andrés Calamaro", gid: "medida", yt: null, id: "UCF9oHXhDMU", key: "medida::UCF9oHXhDMU" });
});

test("saltea lo roto y lo repetido; sin ninguna canción no hay partida", ()=>{
  const m = armarMedida("abcd1234", { nombre: "x", canciones: [...LISTA.canciones, ["Otra vez", "", "dKJM2ux3bF8"], ["Mal", "", "corto"], null] });
  assert.equal(m.canciones.length, 2);
  assert.equal(armarMedida("abcd1234", { nombre: "x", canciones: [] }), null);
  assert.equal(armarMedida("abcd1234", null), null);
});

test("distingue el código que no existe de la falta de red", async (t)=>{
  const f = t.mock.method(globalThis, "fetch", async ()=> Response.json(null));
  assert.equal((await traerMedida("abcd1234")).estado, "no");
  f.mock.mockImplementation(async ()=> Response.json(LISTA));
  assert.equal((await traerMedida("abcd1234")).canciones.length, 2);
  f.mock.mockImplementation(async ()=>{ throw new TypeError("sin red"); });
  assert.equal((await traerMedida("abcd1234")).estado, "error");
});

test("se ve el nombre (escapado) y cuántas son, nunca los títulos", ()=>{
  const m = armarMedida("abcd1234", LISTA);
  const html = medidaHtml(m) + tarjetaMedidaHtml(m);
  assert.ok(html.includes("Fin de &lt;año&gt;") && html.includes("2 canciones elegidas"));
  assert.ok(!/Flaca|Calamaro|Matador/.test(html));
});

test("el código: 8 letras minúsculas o números", ()=>{
  assert.ok(esCodigoMedida("cd813fff"));
  [null, "", "CD813FFF", "cd813ff", "cd813fff'"].forEach(c=> assert.ok(!esCodigoMedida(c)));
});
