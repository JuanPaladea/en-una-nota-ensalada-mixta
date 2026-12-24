import { defineConfig } from "vite";
import { existsSync, readdirSync } from "node:fs";

// Las páginas para buscadores (scripts/paginas.mjs): la de adivinar canciones,
// una por género adentro de esa carpeta, la de las fiestas y la de partidas
// personalizadas
function paginasSeo(){
  const out = {};
  if(existsSync("adivinar-canciones/index.html")) out["adivinar-canciones"] = "adivinar-canciones/index.html";
  if(existsSync("adivinar-canciones")){
    for(const d of readdirSync("adivinar-canciones", { withFileTypes: true })){
      if(d.isDirectory() && existsSync(`adivinar-canciones/${d.name}/index.html`)) out["genero-" + d.name] = `adivinar-canciones/${d.name}/index.html`;
    }
  }
  if(existsSync("juego-para-fiestas/index.html")) out["juego-para-fiestas"] = "juego-para-fiestas/index.html";
  if(existsSync("partidas-personalizadas/index.html")) out["partidas-personalizadas"] = "partidas-personalizadas/index.html";
  return out;
}

export default defineConfig({
  // rutas relativas: el sitio funciona tanto en la raíz del dominio como en subcarpetas
  base: "./",
  build: {
    target: "es2018",
    outDir: "dist",
    // el juego, Cómo se juega (/como-se-juega/), Privacidad (/privacidad/) y
    // las páginas para buscadores
    rollupOptions: {
      input: {
        main: "index.html",
        "como-se-juega": "como-se-juega/index.html",
        privacidad: "privacidad/index.html",
        ...paginasSeo(),
      },
    },
  },
});
