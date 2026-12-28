// /api en Vercel: vercel.json manda acá todo lo de /api/*. Toda la lógica está
// en servidor/api.mjs; en Netlify entra por netlify/functions/api.mjs.
//
// El tope de pedidos por IP no va en el código: es una regla del firewall del
// proyecto (ver README, Deploy).
import api from "../servidor/api.mjs";

export default { fetch: (req)=> api(req) };
