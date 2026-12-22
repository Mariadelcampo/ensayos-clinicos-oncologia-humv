// Web pública: actividad resumida de la unidad, leída de las fichas ("Ensayos") y de "Inclusiones (Actividad)".
// Solo salen cifras agregadas: pacientes por año y por fase, ensayos nuevos del año y ensayos por promotor y área.
import { leerEnsayos, conCache } from "../../lib/notion.js";
import { promotor } from "../../lib/promotores.js";

const DS_INCLUSIONES = "43d70d32-e7ae-8197-9ba1-000be4d95570";
// Solo ensayos ya abiertos en algún momento: de las próximas aperturas no se dice el promotor
const INICIADO = ["🟢 Reclutando", "⏯️ Reclutamiento pausado", "🩺 Activo sin reclutar", "🔒 Cerrado"];

// Las fases mixtas cuentan en la más avanzada: I/Ib en Fase I, I/II en Fase II, II/III y IIIb en Fase III
const grupoFase = (f) => {
  const m = String(f).match(/(IV|III|II|I)b?$/);
  return m ? "Fase " + m[1] : "Otras";
};

const suma = (o, k) => { o[k] = (o[k] || 0) + 1; };

export async function onRequestGet({ request, env, waitUntil }) {
  try {
    return await conCache(request, { waitUntil }, async () => {
      const [fichas, inclusiones] = await Promise.all([leerEnsayos(env.NOTION_TOKEN), leerEnsayos(env.NOTION_TOKEN, DS_INCLUSIONES)]);
      const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
      const anio = hoy.slice(0, 4);

      const porAnio = {}, porFase = {};
      for (const r of inclusiones) {
        const f = r["Fecha de inclusión"];
        if (!f) continue;
        suma(porAnio, f.slice(0, 4));
        suma(porFase, grupoFase(r["Fase (auto)"] || r.Fase || ""));
      }

      // Un ensayo con varias cohortes tiene varias fichas con el mismo código: cuenta una vez
      const vistos = new Set(), red = {};
      let nuevos = 0;
      for (const f of fichas) {
        if (!INICIADO.includes(f.Fase)) continue;
        const clave = f["Código"] || f.Ensayo;
        if (vistos.has(clave)) continue;
        vistos.add(clave);
        const v = f["Visita de inicio"];
        if (v && v.slice(0, 4) === anio && v <= hoy) nuevos++;
        const p = promotor(f.Promotor);
        if (p && f["Área"]) suma(red, [p.nombre, p.tipo, f["Área"]].join("|"));
      }

      return {
        fecha: hoy, anio, nuevos, porAnio, porFase,
        red: Object.entries(red).map(([k, n]) => { const [p, t, a] = k.split("|"); return { p, t, a, n }; }),
      };
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "No se pudieron leer los datos", motivo: !env.NOTION_TOKEN ? "falta la llave" : (String(e.message).match(/^Notion \d+/) || ["error interno"])[0] }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
}
