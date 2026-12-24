// Las páginas para buscadores salen de src/data.js (scripts/paginas.mjs): que
// estén al día, que cada una esté en el sitemap y que sus links al juego
// nombren géneros que existen.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { paginas, rutas } from "../scripts/paginas.mjs";
import { GENRES } from "../src/data.js";

const todas = paginas();

test("los HTML del repo coinciden con lo que arma el script", ()=>{
  for(const [archivo, html] of Object.entries(todas)){
    const actual = readFileSync(new URL("../" + archivo, import.meta.url), "utf8").replace(/\r\n/g, "\n");
    assert.equal(actual, html, `${archivo} quedó viejo: corré npm run paginas`);
  }
});

test("hay una página por género, más la general, la de las fiestas y la de pedidos", ()=>{
  assert.equal(Object.keys(todas).length, GENRES.length + 3);
});

test("el formulario de pedidos lleva lo que Netlify necesita para recibirlo", ()=>{
  const html = todas["partidas-personalizadas/index.html"];
  const nombre = html.match(/<form name="([^"]+)"[^>]*data-netlify="true"/)[1];
  assert.ok(html.includes(`name="form-name" value="${nombre}"`));
});

test("cada página está en el sitemap", ()=>{
  const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  rutas().forEach(u=> assert.ok(sitemap.includes(`<loc>${u}</loc>`), u));
});

test("los links al juego llevan géneros que existen", ()=>{
  const ids = new Set(GENRES.map(g=> g.id));
  for(const [archivo, html] of Object.entries(todas)){
    for(const [, lista] of html.matchAll(/\?genero=([a-z0-9,]+)/g)){
      lista.split(",").forEach(id=> assert.ok(ids.has(id), `${archivo}: ${id}`));
    }
  }
});
