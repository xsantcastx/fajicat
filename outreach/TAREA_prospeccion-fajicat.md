---
name: prospeccion-fajicat
description: BORRADOR. Busca clínicas veterinarias y tiendas de mascotas en Colombia con correo publicado, les envía un correo personalizado desde fajicat@outlook.es, revisa respuestas y actualiza el Excel de prospectos.
---

> **DECISIÓN DEL USUARIO (12/12/2026): no más prospección en frío desde fajicat@outlook.es.** Canal actual: WhatsApp, enviado a mano por Mariana o Alejandra desde su propio WhatsApp con `seguimiento/whatsapp_envios.html` (se regenera con `herramientas/whatsapp.py`; máximo 10 al día). El correo en frío vuelve solo cuando exista un buzón propio en fajicat.com con SPF, DKIM y DMARC, y empezando con la plantilla ligera a 3 al día. Lo que sigue en este documento describe el envío por Outlook y queda como referencia, no como instrucción vigente.
>
> **Estado: borrador, no programada. ENVÍOS DETENIDOS (12/12/2026, 14:30).** Tras desbloquear la cuenta se enviaron Cisvet y Punto Vet con 20 minutos de separación y Microsoft devolvió los dos sin entregarlos: «550 5.7.520 Message blocked because it contains content identified as spam. AS(4810)». Es el filtro de salida de Outlook, no el servidor del destinatario. No envíes más primeros contactos desde fajicat@outlook.es con la plantilla diseñada. Esa cuenta es además la que el negocio usa para Meta e Instagram: no la arriesgues. Pendiente de decisión del usuario: otro remitente (correo propio en fajicat.com) o WhatsApp. Historial: El 12/12/2026 las cuatro pruebas a Gmail llegaron a spam (diseñada, ligera, sin enlace y con enlace a Instagram). El usuario decidió ese día enviar igualmente con la plantilla diseñada («si va a spam, es lo que hay»). Salieron 5 correos a clínicas, uno cada 2 o 3 minutos; al sexto Outlook mostró «Hemos observado una actividad inusual en su cuenta de Outlook. Para protegerle, la hemos bloqueado temporalmente. Compruebe su cuenta». Ese mismo día rebotó Veterinaria Ditaires (buzón inexistente). Si el bloqueo vuelve a aparecer, detente: solo la dueña puede verificar la cuenta (botón «Comprobar»). Los borradores de Cisvet y Punto Vet en Outlook están dañados (Cisvet sin cuerpo): no los envíes, redáctalos de nuevo. Cuando se reanude: máximo 3 al día la primera semana y al menos 20 minutos entre envíos. Pendiente además: (2) la lista de precios por volumen para responder, (3) el visto bueno del usuario a los textos. Cuando esté lista se copia a `~/.claude/scheduled-tasks/prospeccion-fajicat/SKILL.md`.

Prospección comercial B2B de Fajicat (fajas postquirúrgicas para gatos y perros, hechas en Medellín). Zona horaria de los destinatarios: America/Bogota. Trabaja SOLO con la cuenta, plantillas y Excel de esta tarea; no toques las cuentas ni los Excel de las tareas de candidaturas.

## Archivos
- Carpeta: `/Users/xsantcastx/Documents/1. Projects/fajicat/outreach/`
- Plantillas de primer contacto (decisión del usuario, 12/12/2026: se usa la DISEÑADA aunque las pruebas llegaron a spam): `plantillas/01_veterinarias.html` para clínicas, `02_tiendas.html` para tiendas y `03_seguimiento.html` para el seguimiento. Las variables `{{...}}` y el asunto sugerido están en el comentario de cabecera. No cambies el diseño; solo rellena variables.
- Las versiones ligeras (`ligera_01`, `ligera_02`, `ligera_03`, solo texto) quedan como alternativa; no se usan salvo orden del usuario.
- Excel: `seguimiento/Prospectos_Fajicat.xlsx` (hojas Prospectos, WhatsApp manual, No contactar, Log, Cómo funciona). Edita con openpyxl sin `data_only`, nunca lo recrees. Antes de cada ejecución haz una copia fechada en `seguimiento/backups/` (una por día como máximo). openpyxl no está en el Python del sistema: crea un venv en el scratchpad.

## Cupo y ritmo
- Cupo tras el bloqueo del 12/12/2026: máximo **3** primeros contactos al día la primera semana después de desbloquear, luego **5**, y solo se sube si pasan dos semanas sin avisos de Outlook. (El cupo original de 15 y 25 al día quedó anulado: la cuenta se bloqueó con 5 envíos en 10 minutos.) No subas el cupo sin autorización nueva. Los seguimientos (plantilla `03_seguimiento`) no cuentan en el cupo, máximo 10 al día.
- Al menos 20 minutos entre envíos. Lunes a viernes. Nunca dos correos al mismo negocio el mismo día.
- Si Outlook muestra cualquier aviso de límite, verificación o actividad inusual: detén los envíos del día y avisa (ver «Si se bloquea»). Una cuenta bloqueada cuesta más que un día sin enviar.

## A quién sí y a quién no
- Sí: clínicas y consultorios veterinarios (prioridad: los que operan o esterilizan), tiendas de mascotas independientes, peluquerías y guarderías que venden accesorios. Orden geográfico: Medellín y Valle de Aburrá, luego Oriente antioqueño, luego Bogotá, Cali, Barranquilla, Bucaramanga, Eje Cafetero y resto.
- Solo correos que el propio negocio publica como contacto comercial (su web, o su perfil oficial de Facebook, Instagram o Google). Guarda la URL exacta donde aparece. Nunca adivines ni construyas direcciones.
- No: correos de personas que no los publican como contacto del negocio, directorios que raspan correos, cadenas nacionales con compras centralizadas (Laika, Gabrica, Agrocampo, Tierragro y similares; van a «Notas» para gestión manual), y todo lo que esté en la hoja «No contactar».
- Negocios que solo publican WhatsApp: no se les escribe desde aquí. Van a la hoja «WhatsApp manual» para que Mariana les escriba.

## Cada correo
- Plantilla `01_veterinarias` para clínicas, `02_tiendas` para tiendas. `{{negocio}}` = nombre tal como lo escriben ellos. `{{intro_personal}}` = una frase real y concreta sobre ese negocio, sacada de su web hoy (un servicio, un barrio, una jornada de esterilización). Si no encuentras nada concreto, no envíes: ese prospecto espera.
- Descuento de bienvenida (autorizado por el usuario el 12/12/2026): los clientes nuevos tienen descuento en su primer pedido SOLO si lo mencionan al momento de la compra. Dilo con las palabras de la plantilla; no digas porcentaje ni valor (decisión del usuario, 12/12/2026: se anuncia sin cifra).
- No prometas muestras gratis, otros descuentos, plazos de entrega ni precios. No inventes clientes ni cifras. Afirmaciones sobre el producto: solo las que ya están en fajicat.com.
- Asunto: el sugerido en la plantilla, con el nombre del negocio. Sin mayúsculas sostenidas ni signos repetidos.
- Seguimiento: UNA sola vez, 7 días hábiles después, con la plantilla `03_seguimiento`, respondiendo en el mismo hilo, y solo si no hubo respuesta ni rebote. Después, nunca más.

## Envío (probado el 12/12/2026 con un correo de prueba)
- Cuenta: fajicat@outlook.es en Outlook web (`https://outlook.live.com/mail/`). Comprueba antes de cada tanda que la sesión abierta es esa cuenta. Si no lo es o pide iniciar sesión, no envíes: avisa. Nunca escribas contraseñas ni códigos.
- Autorización (12/12/2026, el usuario): envío automático desde el primer día, dentro del cupo y cumpliendo todas las reglas de este documento.
- Antes de enviar: busca el correo y el dominio en Enviados y en el Excel (duplicados y buzones compartidos) y en «No contactar».
- Procedimiento que funcionó:
  1. «Correo nuevo». Si un tooltip tapa el botón, mueve el ratón a otra zona y vuelve a intentarlo.
  2. Para: enfoca el campo `[aria-label="Para"]`, escribe la dirección y luego haz clic real al final del campo y escribe `;`. Tiene que quedar como ficha (con la X); si queda como texto suelto, «Enviar» sigue desactivado.
  3. Asunto: enfoca `input[aria-label="Asunto"]` y escribe. No hagas clic por coordenadas: la lista de sugerencias de «Para» lo tapa y el texto acaba en el campo equivocado.
  4. Cuerpo (`[aria-label="Cuerpo del mensaje"]`): selecciona todo su contenido y lanza un evento `paste` sintético con el HTML en `text/html` (`new DataTransfer()` + `new ClipboardEvent('paste', {clipboardData, bubbles:true, cancelable:true})`), y espera ~2 s. NO uses `execCommand('insertHTML')` ni `innerHTML`: Outlook borra todos los estilos y las imágenes.
  5. Antes de pegar, quita el comentario de cabecera de la plantilla. No añadas texto oculto de vista previa: Outlook lo muestra como texto visible.
- Verifica: destinatario como ficha, asunto, ninguna `{{variable}}`, un solo saludo. En las ligeras: ninguna imagen y un único enlace (a fajicat.com). En las diseñadas: 2 imágenes cargadas (`img.complete` y `naturalWidth > 0`). Solo entonces pulsa «Enviar» y confirma en Elementos enviados.
- Outlook subraya los enlaces y cambia algún color al pegar; es esperado.
- Nunca reintentes un destinatario bloqueado ni cambies de cuenta o canal para eludir un bloqueo.

## Respuestas (revísalas al empezar cada ejecución)
- «No, gracias», quejas o bajas: añade correo y dominio a «No contactar» ese mismo día y marca la fila. No respondas más que un «Entendido, no les escribimos más. Gracias.»
- Interés, preguntas de precio, pedidos o propuestas: NO negocies ni des precios. Si preguntan cuánto es el descuento de bienvenida, tampoco lo inventes: pásalo a Mariana. Marca la fila «Interesado», pon lo que piden en «Próxima acción» y destácalo al principio del informe para Mariana. (Cuando exista la lista de precios por volumen aprobada, se añadirá aquí una respuesta estándar.)
- Rebotes: marca «Rebote», no reintentes, cuenta en el cupo.
- Si un negocio dice que el correo le llegó a spam, o si en un día hay 3 o más rebotes: detén los envíos y avisa (ver «Si se bloquea»).
- Respuestas automáticas: anota y sigue.

## Registro
Cada envío confirmado actualiza su fila: Estado «Enviado», fecha, plantilla, asunto, seguimiento previsto. Añade una fila a «Log» con el resumen del día (enviados, seguimientos, respuestas, rebotes, bajas, bloqueos). Guarda aunque no haya envíos y reabre el Excel para comprobarlo.

## Si se bloquea
Permiso denegado al enviar, sesión cerrada o en otra cuenta, aviso de Outlook, o cualquier motivo que deje el cupo sin completar: envía UNA PushNotification («BLOQUEADO Fajicat: motivo, enviados/cupo, qué hacer»), deja los correos pendientes como «Listo - No enviado» en el Excel y continúa con las fases que no envían (respuestas, búsqueda, registro).

## Informe final (español, fechado)
Primero: respuestas que requieren a Mariana. Luego: enviados por tipo y ciudad, seguimientos, rebotes, bajas, nuevos en «WhatsApp manual», prospectos verificados en cola, y cualquier bloqueo. No declares éxito si no se envió.
