// Web pública: noticias que salen solas de las fichas. Por ahora, solo ensayos que acaban de abrir el reclutamiento
// (visita de inicio en los últimos 90 días) y que están marcados "Sale en la web: Sí".
import { leerEnsayos, conCache } from "../../lib/notion.js";

const DIAS = 90, MAXIMO = 6;

export function noticias(fichas, hoy) {
  const desde = new Date(Date.parse(hoy) - DIAS * 864e5).toISOString().slice(0, 10);
  const vistos = new Set();
  return fichas
    .filter((f) => f.Fase === "🟢 Reclutando" && f["Sale en la web"] === "Sí" && f["Visita de inicio"] >= desde && f["Visita de inicio"] <= hoy)
    .sort((a, b) => b["Visita de inicio"].localeCompare(a["Visita de inicio"]))
    .filter((f) => !vistos.has(f.Ensayo) && vistos.add(f.Ensayo))
    .slice(0, MAXIMO)
    .map((f) => ({
      id: f["Visita de inicio"] + " " + f.Ensayo, fecha: f["Visita de inicio"], tipo: "apertura",
      titulo: "Nuevo ensayo abierto: " + f.Ensayo, texto: [f["Área"], f.Contexto].filter(Boolean).join(" · "), enlace: "#ensayos",
    }));
}

export async function onRequestGet({ request, env, waitUntil }) {
  try {
    return await conCache(request, { waitUntil }, async () => {
      const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
      return { noticias: noticias(await leerEnsayos(env.NOTION_TOKEN), hoy) };
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "No se pudieron leer los datos", motivo: !env.NOTION_TOKEN ? "falta la llave" : (String(e.message).match(/^Notion \d+/) || ["error interno"])[0] }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
}
