// /api en Netlify. Toda la lógica está en servidor/api.mjs; en Vercel entra por
// api/index.mjs.
export { default } from "../../servidor/api.mjs";

// rateLimit: hasta 120 pedidos por minuto por IP; pasado eso Netlify responde
// 429 sin llegar a ejecutar la función (ni a la base). Una partida de 10
// canciones son unos 4 pedidos. Si la regla quedara mal escrita el deploy no
// falla: se ve en el log del deploy.
export const config = {
  path: "/api/*",
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
