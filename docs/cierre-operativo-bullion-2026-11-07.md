# BULLION — Cierre operativo y técnico (7 de noviembre de 2026)

## Resultado
La aplicación BULLION se encuentra desplegada en producción en `https://bullionmining.app`. Se completaron las tareas de validación gratuitas y sin movimientos de fondos descritas en este informe.

**No se realizaron compras, transferencias cripto, cargos, cambios de precio, activaciones de TRC20 ni envíos de correo provocados por las pruebas de cierre.**

## Cambios publicados
- [PR #100](https://github.com/bullionteamoficial/bullion/pull/100): el sistema de envío comercial falla de forma segura si la consulta de entregas anteriores devuelve un error; verifica firma de baja comercial antes de reservar una entrega. Se muestra el correo registrado como contacto alternativo en solicitudes antiguas sin canal.
- [PR #101](https://github.com/bullionteamoficial/bullion/pull/101): diagnóstico comercial privado `?dry_run=1`, exclusivamente de lectura y sin llamadas a Resend.
- [PR #102](https://github.com/bullionteamoficial/bullion/pull/102): todos los despliegues de Vercel ejecutan `pnpm test && pnpm typecheck && next build`. Las pruebas funcionales y de seguridad pasan antes de publicar.
- [PR #103](https://github.com/bullionteamoficial/bullion/pull/103): ejecución segura del diagnóstico comercial con la credencial de solo lectura compartida con el programador de pagos, sin conceder autorización para enviar correos. Comparación de credenciales en tiempo constante.
- Este documento deja evidencia resumida y distinciones entre pruebas gratuitas y confirmación de pagos reales.

## Validaciones en producción
| Área | Evidencia |
|---|---|
| Despliegue Vercel | READY, compilación completa con pruebas y TypeScript |
| Pruebas aplicación | 55 aprobadas |
| Pruebas estáticas de seguridad | 11 aprobadas |
| Inicio, planes, registro | HTTP 200 / HTTP 200 / HTTP 200 |
| Diagnóstico privado sin autorización | HTTP 401 |
| Credencial de diagnóstico intentando ejecutar envíos | HTTP 401 |
| Diagnóstico comercial autorizado, de solo lectura | HTTP 200; `dryRun=true`; `sent=0`; `configured=true`; `sendingEnabled=true` |
| Solicitudes pendientes | 3 |
| Correos de solicitud aceptados por proveedor | 3 |
| Correos de bienvenida/seguimiento aceptados por proveedor | 6; los 5 de bienvenida fueron aceptados el 7/nov a las 14:00 UTC y el recordatorio 72h el 6/nov a las 14:00 UTC |
| Programador BEP20 | Activo cada 2 minutos; 125 de 125 ejecuciones de la tarea exitosas en la ventana observada de 24 h |
| Monitor BEP20 HTTP | Respuesta 200, `enabled=true`, orden pendiente consultada, sin liquidaciones nuevas |
| BEP20 direcciones habilitadas | 3 |
| TRC20 habilitado | No; permanece desactivado |
| Compras BEP20 activadas por scanner | 0 |
| Pagos BEP20 detectados | 0 |

**Nota:** cron.job exitoso verifica el envío de la tarea programada; además se comprobó la respuesta HTTP 200 de su endpoint por separado. La aceptación de un correo por el proveedor no demuestra su lectura por el destinatario.

## Pruebas transaccionales sin dinero — Supabase DEV
- Solicitud de licencia con canal `email` y atribución `utm_source=instagram`, `utm_campaign=audit-free`; valores guardados correctamente en el registro de prueba.
- Orden BEP20 simulada por importe identificado de **99.01 USDT**, sin transferencia en cadena.
- Liquidación simulada: activación exacta de **una licencia** y registro de **un evento**.
- Segundo intento de liquidación: rechazado/idempotente; no generó doble activación.
- Todas las modificaciones de las pruebas se revirtieron. Consulta posterior: 0 órdenes, 0 eventos y 0 receptores activos en DEV; no quedaron solicitudes con la campaña de auditoría.
- Estas pruebas verifican lógica interna de base de datos. **No** prueban que una transferencia USDT de mainnet llegue ni sea detectada.

## Analítica real observada
Consulta de eventos Vercel Analytics del **28/oct/2026 al 7/nov/2026**:
- 235 interacciones medidas, 58 visitantes distintos que generaron al menos un evento.
- `cta_whatsapp`: 113 clics.
- `cta_create_account`: 43 clics.
- `cta_configurator_whatsapp`: 16 clics.
- `cta_buy_license`: 5 clics.
- Ninguna solicitud almacenada en producción muestra actualmente atribución UTM; el guardado en BD se probó en DEV. Los enlaces externos deben llevar parámetros UTM para identificar campañas. Los clics no son ventas y el total de visitantes que generan eventos no es el total de tráfico web.
- En `/admin/embudo` las conversiones de registro, solicitud y pago se calculan con datos operativos de Supabase. Las visitas y clics se consultan por separado en Vercel.

## Seguridad
- Revisión estructural de funciones privilegiadas de la base: 48 funciones `SECURITY DEFINER` en `public`, ninguna ejecutable por el rol `anon` bajo permisos consultados.
- Las funciones autorizadas a usuarios autenticados contienen las comprobaciones de identidad o administrador observadas en la revisión estática. **Esto no equivale a una prueba de penetración.**
- El asesor de Supabase señala tablas con RLS habilitado sin política (acceso intencional mediante RPC/rol de servicio; revisar privilegios antes de añadir políticas) y funciones `SECURITY DEFINER` disponibles para usuarios autenticados (con guardas funcionales). También indica la opción de protección contra contraseñas filtradas, que pertenece al plan Pro de Supabase y **no se habilitó**, porque este cierre no permite gastos.

## Límites que no se pueden eliminar honestamente con pruebas gratuitas
1. **Primer pago real BEP20:** el sistema está publicado, pero todavía no se ha realizado una transferencia controlada de USDT en BSC para acreditar detección y activación de licencia en mainnet. No inventar una verificación real.
2. **GitHub Actions:** las ejecuciones fallan antes de asignar runner (`runner_id=0`, `steps=[]`) tanto con `ubuntu-latest` como con `ubuntu-24.04`. Esto ocurre antes de los comandos del repositorio y podría depender de configuración/cupo/facturación o servicio de GitHub. No se aumentó presupuesto ni se habilitaron servicios pagos. La puerta de pruebas de Vercel ya protege nuevos despliegues.
3. **Cron comercial diario — ejecución comprobada:** se observaron cinco correos de bienvenida aceptados el 7/nov a las 14:00 UTC y un seguimiento aceptado el 6/nov a las 14:00 UTC, exactamente la hora de `vercel.json`. El diagnóstico de solo lectura respondió HTTP 200. No hubo un envío manual desde esta auditoría; las futuras ejecuciones se seguirán supervisando como operación normal.
4. **TRC20:** se mantiene deshabilitado por elección del operador; no se compró TRX ni se activaron billeteras.
5. **Atribución de marketing:** el código registra las UTM que llegan, pero la atribución de campañas requiere enlaces etiquetados en canales externos; no se modificaron perfiles sociales.

## Cambios deliberadamente NO hechos
- No transferir crypto, no realizar pagos o cargos, no habilitar nuevos métodos, no inventar cobros ni clientes.
- No enviar mensajes comerciales por el cron de producción desde una prueba administrativa.
- No cambiar políticas RLS en bloque, no alterar los permisos del rol de servicio.
- No modificar settings de facturación GitHub/Supabase/Vercel.

## Enlaces operativos
- Sitio: https://bullionmining.app
- Gestión: https://bullionmining.app/admin
- Embudo comercial: https://bullionmining.app/admin/embudo
- Solicitudes: https://bullionmining.app/admin/requests
- Canal de Telegram: https://t.me/+uJCeckOI9SMzOWYx

**Dictamen:** los cambios y validaciones gratuitas verificables quedaron publicados; las únicas comprobaciones no acreditadas requieren una transferencia real, una configuración bajo autoridad de la cuenta GitHub o el uso de una función de plan pago. BULLION BEP20 sigue habilitado y TRC20 deshabilitado.
