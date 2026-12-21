# Web pública en Cloudflare Pages

- `public/`: la web (mismo diseño). Las newsletters y el organigrama se copian desde la raíz del repositorio al publicar (ver comando de compilación).
- `functions/api/ensayos.js`: lee la base **Ensayos** de Notion (solo lectura) y devuelve solo los ensayos con "Sale en la web: Sí". Sin IP ni fechas de contrato. Caché de 10 minutos.
- Si Notion falla, la web usa la copia incluida en `index.html`.

Configuración en Cloudflare Pages:
- Directorio raíz: `cloudflare`
- Comando de compilación: `cp ../*.pdf ../organigrama.png public/`
- Directorio de salida: `public`
- Variable secreta: `NOTION_TOKEN` (la llave de la integración "Web ensayos HUMV")

Nunca datos de pacientes.

Estado (21-dic-2026): proyecto Pages `ensayos-oncologia-humv` creado; secreto NOTION_TOKEN configurado en Cloudflare (llave ntn_).
Si se cambia el secreto, hay que volver a publicar (nuevo commit o "Retry deployment").
