// Lectura de la base "Ensayos" de Notion (solo lectura). La llave va en el secreto NOTION_TOKEN.
const DS = "43a70d32-e7ae-81c1-a104-000baf979ad8";

export async function leerEnsayos(token, ds = DS) {
  const filas = [];
  let cursor;
  do {
    const r = await fetch(`https://api.notion.com/v1/data_sources/${ds}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cursor ? { page_size: 100, start_cursor: cursor } : { page_size: 100 }),
    });
    if (!r.ok) throw new Error(`Notion ${r.status}: ${await r.text()}`);
    const j = await r.json();
    for (const p of j.results) filas.push({ _id: p.id.replace(/-/g, ""), ...plano(p.properties) });
    cursor = j.has_more ? j.next_cursor : undefined;
  } while (cursor);
  return filas;
}

function plano(props) {
  const o = {};
  for (const [k, v] of Object.entries(props)) {
    switch (v.type) {
      case "title": o[k] = v.title.map((t) => t.plain_text).join("") || null; break;
      case "rich_text": o[k] = v.rich_text.map((t) => t.plain_text).join("") || null; break;
      case "select": o[k] = v.select ? v.select.name : null; break;
      case "multi_select": o[k] = v.multi_select.map((s) => s.name); break;
      case "date": o[k] = v.date ? v.date.start.slice(0, 10) : null; break;
      case "url": o[k] = v.url || null; break;
      case "number": o[k] = v.number; break;
      case "relation": o[k] = v.relation.map((r) => r.id.replace(/-/g, "")); break;
      case "formula": o[k] = !v.formula ? null : v.formula.type === "number" ? v.formula.number : v.formula.type === "string" ? v.formula.string : null; break;
      case "rollup": o[k] = v.rollup && v.rollup.type === "number" ? v.rollup.number : null; break;
      default: break;
    }
  }
  return o;
}

// Respuesta JSON con caché de 10 minutos en Cloudflare
export async function conCache(request, ctx, crear) {
  const cache = caches.default;
  const clave = new Request(new URL(request.url).toString(), { method: "GET" });
  const guardada = await cache.match(clave);
  if (guardada) return guardada;
  const datos = await crear();
  const resp = new Response(JSON.stringify(datos), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=600" },
  });
  ctx.waitUntil(cache.put(clave, resp.clone()));
  return resp;
}
