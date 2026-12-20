import test from "node:test";
import assert from "node:assert/strict";

// Lo mínimo de un navegador para poder importar sala.js, y una base de mentira
// que hace lo mismo que public.sala_ronda y public.sala_pulsar.
const guardado = new Map();
globalThis.window = globalThis;
globalThis.location = { hostname: "localhost", search: "", pathname: "/", hash: "", href: "http://localhost/" };
globalThis.document = { addEventListener(){}, getElementById: ()=> null, hidden: false };
globalThis.sessionStorage = { getItem: (k)=> guardado.get(k) ?? null, setItem: (k, v)=> guardado.set(k, v), removeItem: (k)=> guardado.delete(k) };

let base, falla;
const rutas = {
  "/api/sala/crear": ({ equipos })=> (base = { equipos, abierta: false, primero: null, excluidos: [] }, { codigo: "ABCD", clave: "k" }),
  "/api/sala/ronda": ({ abierta, limpiar, equipos, excluidos = [] })=>{
    if(!base) return false;
    if(abierta || limpiar) base.primero = null;
    Object.assign(base, { abierta, excluidos, equipos: equipos ? equipos.map(n=> n ?? "") : base.equipos });
    return true;
  },
  "/api/sala/estado": ()=> base && { abierta: base.abierta, primero: base.primero },
};
globalThis.fetch = async (ruta, { body })=>{
  const datos = JSON.parse(body);
  if(falla && falla(ruta, datos)) throw new TypeError("sin red");
  return { ok: true, json: async ()=> rutas[ruta](datos) };
};
const toca = (lugar)=>{ if(base.abierta && base.primero === null && !base.excluidos.includes(lugar)) base.primero = lugar; };

const S = await import("../src/sala.js");

// Relojes de mentira, y dejar correr las promesas entre un paso y otro
async function armar(t, equipos){
  // La sala del test anterior dejó relojes de mentira que ya no existen
  falla = null; S.cerrarSala();
  await new Promise(ok=> setImmediate(ok));
  guardado.clear();
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1e12 });
  const pasar = async (ms, paso = 100)=>{
    for(let i = 0; i < ms; i += paso){
      t.mock.timers.tick(paso);
      await new Promise(ok=> setImmediate(ok));
    }
  };
  await S.abrirSala(equipos);
  const avisos = [];
  const abrir = (nombres)=> S.abrirPulsadores(nombres, (i)=> avisos.push(nombres[i]), ()=> avisos.push("cortado"));
  return { pasar, avisos, abrir };
}

test("el que toca primero queda elegido, una sola vez", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul"]);
  abrir(["Rojo", "Azul"]);
  await pasar(1000);
  toca(1); toca(0);
  await pasar(1000);
  assert.deepEqual(avisos, ["Azul"]);
});

test("si se pierde el aviso de abrir la ronda, se manda de nuevo", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul"]);
  let cortes = 0;
  falla = (ruta, d)=> ruta.endsWith("/ronda") && d.abierta && cortes++ === 0;
  abrir(["Rojo", "Azul"]);
  await pasar(1000);
  assert.equal(base.abierta, true);
  toca(0);
  await pasar(1000);
  assert.deepEqual(avisos, ["Rojo"]);
});

test("con la ronda sin abrir, no vale el que había tocado antes", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul"]);
  base.primero = 1;
  falla = (ruta, d)=> ruta.endsWith("/ronda") && d.abierta;
  abrir(["Rojo", "Azul"]);
  await pasar(3000);
  assert.deepEqual(avisos, []);
});

test("a los 5 minutos se cierra también en la base y avisa; después se puede reabrir", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul"]);
  abrir(["Rojo", "Azul"]);
  // la base de mentira contesta en el acto: se avanza de a pasos largos
  await pasar(5 * 60 * 1000 + 5000, 1000);
  assert.deepEqual(avisos, ["cortado"]);
  assert.equal(base.abierta, false);
  abrir(["Rojo", "Azul"]);
  await pasar(1000);
  toca(1);
  await pasar(1000);
  assert.deepEqual(avisos, ["cortado", "Azul"]);
});

test("quitar un equipo no corre a los demás, y el que se quitó no puede tocar", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul", "Verde"]);
  S.quitarDeSala(0);
  S.cambiaronEquipos(["Azul", "Verde"]);
  await pasar(1000);
  assert.deepEqual(base.equipos, ["", "Azul", "Verde"]);
  abrir(["Azul", "Verde"]);
  await pasar(1000);
  toca(0);
  await pasar(1000);
  assert.deepEqual(avisos, []);
  toca(2);
  await pasar(1000);
  assert.deepEqual(avisos, ["Verde"]);
});

test("los equipos que cambian al armar la partida llegan a la base sin esperar a la primera canción", async (t)=>{
  const { pasar } = await armar(t, ["Equipo 1", "Equipo 2"]);
  S.cambiaronEquipos(["Roj", "Equipo 2"]);
  S.cambiaronEquipos(["Rojo", "Azul", "Verde"]);
  await pasar(1000);
  assert.deepEqual(base.equipos, ["Rojo", "Azul", "Verde"]);
  assert.equal(base.abierta, false);
});

test("con los 12 lugares usados, un equipo nuevo toma uno vacío", async (t)=>{
  const doce = Array.from({ length: 12 }, (_, i)=> "E" + i);
  const { pasar } = await armar(t, doce);
  S.quitarDeSala(3);
  S.cambiaronEquipos([...doce.filter((_, i)=> i !== 3), "Nuevo"]);
  await pasar(1000);
  assert.equal(base.equipos.length, 12);
  assert.equal(base.equipos[3], "Nuevo");
  assert.equal(base.equipos[4], "E4");
});

test("al recargar se recupera la sala con sus lugares y se cierra la ronda vieja", async (t)=>{
  const { pasar, avisos, abrir } = await armar(t, ["Rojo", "Azul", "Verde"]);
  S.quitarDeSala(0);
  abrir(["Azul", "Verde"]);
  await pasar(1000);
  const enCurso = S.lugaresDeSala(2), copia = guardado.get("eun_sala_v1");
  S.cerrarSala();                       // la página de antes ya no está…
  await pasar(500);
  guardado.set("eun_sala_v1", copia);   // …pero lo guardado y la ronda abierta sí
  base.abierta = true; base.primero = 1;
  assert.equal(S.recuperarSala(), true);
  S.ponerLugares(enCurso);
  await pasar(500);
  assert.equal(base.abierta, false);
  assert.equal(base.primero, null);
  abrir(["Azul", "Verde"]);
  await pasar(1000);
  toca(1);
  await pasar(1000);
  assert.deepEqual(avisos, ["Azul"]);
});

test("una sala que la base ya borró se olvida y avisa", async (t)=>{
  const { pasar } = await armar(t, ["Rojo", "Azul"]);
  base = null;
  let perdida = 0;
  S.recuperarSala(()=> perdida++);
  await pasar(500);
  assert.equal(perdida, 1);
  assert.equal(S.salaActual(), null);
  assert.equal(guardado.has("eun_sala_v1"), false);
});

test("apagar los pulsadores olvida la sala: al recargar no vuelve", async (t)=>{
  await armar(t, ["Rojo", "Azul"]);
  S.cerrarSala();
  assert.equal(S.recuperarSala(), false);
});
