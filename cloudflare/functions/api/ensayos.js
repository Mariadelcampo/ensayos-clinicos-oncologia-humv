// Web pública: solo ensayos marcados "Sale en la web: Sí". Sin fechas de contrato ni IP.
import { leerEnsayos, conCache } from "../../lib/notion.js";

const ABIERTO = ["🟢 Reclutando"];
const PAUSADO = ["⏯️ Reclutamiento pausado"];
const PROXIMA = ["📬 Próxima apertura", "🤝 Empieza negociación", "⏸️ Negociación con equipo costes extraordinarios", "🏛️ Negocia IDIVAL", "✍️ Firmado"];

function slug(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function onRequestGet({ request, env, waitUntil }) {
  try {
    return await conCache(request, { waitUntil }, async () => {
      const filas = await leerEnsayos(env.NOTION_TOKEN);
      const out = [];
      let np = 0;
      for (const f of filas) {
        if (f["Sale en la web"] !== "Sí") continue;
        const estado = ABIERTO.includes(f.Fase) ? "abierto" : PAUSADO.includes(f.Fase) ? "pausado" : PROXIMA.includes(f.Fase) ? "proxima_apertura" : null;
        if (!estado) continue;
        const t = {
          area: f["Área"], subtipo: f.Subtipo, contexto: f.Contexto, poblacion: f["Población"],
          biomarcador: f.Biomarcador, estado, fase: f["Fase clínica"], tipo_estudio: "ensayo",
        };
        if (estado === "proxima_apertura") {
          // Las próximas aperturas salen sin nombre, código ni enlaces (como hasta ahora)
          t.id = "proxima-" + (++np);
        } else {
          t.id = slug(f.Ensayo) + (f.Cohorte ? "-" + slug(f.Cohorte) : "");
          t.nombre = f.Ensayo; t.codigo = f["Código"]; t.intervencion = f.Tratamiento;
          t.enlace = f.ClinicalTrials; t.eu_ct = f["EU CT"];
          if (f["EU CT"]) t.enlace_eu = "https://euclinicaltrials.eu/search-for-clinical-trials/?lang=es&EUCT=" + f["EU CT"];
          t.cohorte = f.Cohorte; t.inicio = f["Inicio del ensayo"];
          if (f["Muestra estimada"] != null) { t.n = f["Muestra estimada"]; t.n_tipo = "Estimated"; }
        }
        for (const k of Object.keys(t)) if (t[k] == null || t[k] === "") delete t[k];
        out.push(t);
      }
      return out;
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "No se pudo leer Notion", motivo: !env.NOTION_TOKEN ? "falta la llave" : (String(e.message).match(/^Notion \d+/) || ["error interno"])[0], tipo_llave: (env.NOTION_TOKEN||"").trim().slice(0,4) + "… (" + (env.NOTION_TOKEN||"").length + " caracteres" + ((env.NOTION_TOKEN||"") !== (env.NOTION_TOKEN||"").trim() ? ", con espacios" : "") + ")" }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
}
