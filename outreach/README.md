# Prospección B2B de Fajicat

Correos a clínicas veterinarias y tiendas de mascotas en Colombia, con el mismo método de las tareas de Candidaturas: buscar contactos verificados, enviar un correo personalizado, revisar respuestas y llevar todo en un Excel.

| Qué | Dónde |
|---|---|
| Plantillas ligeras (solo texto; las primeras a usar cuando haya buzón en fajicat.com) | `plantillas/ligera_01_veterinarias.html`, `ligera_02_tiendas.html`, `ligera_03_seguimiento.html` |
| Plantillas diseñadas (se enviaron el 12/12/2026; Microsoft las bloqueó como spam) | `plantillas/01_veterinarias.html`, `02_tiendas.html`, `03_seguimiento.html` |
| Vista previa con datos de ejemplo | `python3 outreach/herramientas/vista_previa.py`, luego el servidor `outreach-preview` (http://localhost:4173) |
| Excel de prospectos | `seguimiento/Prospectos_Fajicat.xlsx` (no se sube a git) |
| Instrucciones de la tarea diaria | `TAREA_prospeccion-fajicat.md` (borrador, aún no programada) |

- **Cuenta de envío:** fajicat@outlook.es (Outlook web).
- **Cupo (correo, cuando se reanude desde fajicat.com):** 3 al día la primera semana, luego 5, con 20 minutos entre envíos. Un solo seguimiento a los 7 días hábiles.
- **Descuento de bienvenida:** clientes nuevos, primer pedido, solo si lo mencionan al comprar. Se anuncia sin cifra (decisión del 12/12/2026); el valor lo aplican Mariana y Alejandra.
- **Imágenes:** solo en las plantillas diseñadas; se sirven desde fajicat.com. Si cambia una foto de `public/gallery`, revísalas.
- **Por qué hay dos juegos de plantillas:** las ligeras se hicieron cuando la diseñada llegó a spam; también llegaron a spam, y el usuario decidió enviar con la diseñada.

## Reglas
1. Solo correos que el negocio publica como contacto, con la URL de la fuente en el Excel.
2. Quien responde «no, gracias» pasa a «No contactar» ese día y no se le vuelve a escribir.
3. La tarea no da precios ni negocia: las respuestas con interés se le pasan a Mariana.
4. Negocios que solo tienen WhatsApp van a la hoja «WhatsApp manual»; la tarea no envía WhatsApp.
5. No borrar ni recrear el Excel; hay copia diaria en `seguimiento/backups/`.

## Pendiente antes de activar
- **Canal actual: WhatsApp a mano (decisión del 12/12/2026).** `python outreach/herramientas/whatsapp.py` (necesita openpyxl) rellena la hoja «WhatsApp manual» del Excel y genera `seguimiento/whatsapp_envios.html`, una página para el celular donde cada tarjeta abre el chat con el mensaje escrito. Lo envía Mariana o Alejandra; máximo 10 al día. Los 4 negocios que sí recibieron correo no están en la lista: esperan su seguimiento del 22/12/2026.
- **Admin → Prospectos** (`/admin/prospectos`): la misma lista dentro del panel, con el mensaje, el botón de WhatsApp, «Ya lo envié» y el estado de cada negocio. Usa la tabla `prospects` (migración `supabase/migrations/0009_prospects.sql`); la carga inicial está en `seguimiento/prospects_seed.sql`, que genera `whatsapp.py`. Cuando el panel esté en uso, el panel manda y la hoja «WhatsApp manual» queda como copia.
- **Lista al día:** `TAREA_prospectos-diarios.md` es la tarea diaria que busca negocios nuevos; los agrega con `herramientas/agregar_prospectos.mjs`, que solo inserta y comprueba que el celular esté publicado en la página del negocio.
- **Correo en frío: en pausa** hasta tener un buzón propio en fajicat.com (con SPF, DKIM y DMARC). No se usa más fajicat@outlook.es para esto: es la cuenta de Meta e Instagram del negocio.
- **Envíos detenidos (12/12/2026):** salieron 5 correos con la plantilla diseñada y Outlook bloqueó la cuenta por «actividad inusual»; la dueña la verificó. Los dos siguientes (Cisvet, Punto Vet, con 20 minutos entre uno y otro) los devolvió Microsoft sin entregar: «550 5.7.520 Message blocked because it contains content identified as spam». Balance: 4 sin rebote, 1 buzón inexistente (Veterinaria Ditaires), 2 bloqueados. Antes, las cuatro pruebas a Gmail habían llegado a spam. Por eso se cambió de canal.
- Lista de precios por volumen para clínicas y tiendas.
- Confirmar los cargos de la firma: Mariana Restrepo «Médica veterinaria · Fundadora» y Alejandra Ospina «Socia fundadora».
