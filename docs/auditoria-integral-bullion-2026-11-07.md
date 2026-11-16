# BULLION — Auditoría integral y hoja de ruta
**Corte:** 7 noviembre 2026 · **Fuentes:** repositorio GitHub (rama `chatgpt/bep20-checkout-foundation-20261107`), respuestas HTTP del sitio público, proyecto Supabase producción (consultas agregadas y linter), BULLION DEV, Vercel preview y GitHub Actions.

## Dictamen ejecutivo
BULLION ya tiene una identidad premium coherente, una app Next.js/Supabase, registro y acceso con licencias, configurador de redes y potencias y un administrador comercial. **La prioridad no es añadir una docena de módulos:** es terminar la conversión de registros a compras, la trazabilidad del cobro y la activación segura. No hay evidencia de pagos comerciales confirmados en la base consultada; no asumir que las licencias activas son pagas.

### Datos observados en producción
- Usuarios registrados: **20**.
- Licencias activas al momento de la consulta: **2** (sin atribuirlas a ventas).
- Solicitudes pendientes: **3**.
- Solicitudes creadas en los últimos 7 días: **3**.
- Registros de `commercial_payments`: **0**.
- Solicitudes con `payment_status='confirmed'`: **0**.
- Home y planes: HTTP 200. No se inspeccionó visualmente un navegador ni se ejecutaron pruebas de carga.

## Implementado en la rama (NO CONFUNDIR CON PRODUCCIÓN)
- Checkout de USDT sobre BNB Smart Chain, cadena 56, contrato Binance-Peg USDT `0x55d398326f99059ff775485246999027b3197955`, 18 decimales.
- Tres direcciones públicas Trust Wallet etiquetadas BULLION #1/#2/#3, precargadas **deshabilitadas** en DEV; ninguna clave privada gestionada por la aplicación.
- Rotación de las mismas tres direcciones según disponibilidad. Máximo una compra pendiente por dirección; importes identificadores en centavos, nunca reutilizados por billetera; pago tardío a revisión; cuarentena tras vencimientos.
- Orden autenticada, cotización calculada en el servidor, cierre de precio de la orden, control de licencias activas, rate limit, verificación de transacción por contrato/destinatario/importe/log/confirmaciones/bloque.
- Liquidación única en transacción de BD con registro on-chain y activación de licencia; solo ejecutable con rol de servicio, no por usuario cliente.
- Panel administrador: balances USDT y BNB por billetera, total consolidado sólo si las tres consultas son confiables, enlaces BscScan y últimas órdenes con estado.
- Invitación a canal de anuncios en español (https://t.me/+uJCeckOI9SMzOWYx) en home y footer; texto en español e inglés, eventos de clic; separada de Telegram privado de atención.
- Tests de verificación de recibos, seguridad estática, tests de SQL/transacciones y DEV. Cambios aún sometidos a CI.

## P0 — Bloqueantes para cobros REALES
1. **Monitoreo continuo:** configurar un proceso confiable cada 1–3 minutos, con registro de errores, bloqueo de concurrencia y alertas. El cron diario de captación no sirve. Alternativa de bajo costo: Supabase pg_cron + pg_net + Vault llamando endpoint autenticado; habilitar sólo después de validar secretos y tiempos.
2. **RPC confiable de BNB mainnet:** configurar proveedor HTTPS con cuota adecuada y cadena 56; controlar interrupciones, retransmisión, límite de logs y crecimiento del cursor.
3. **Revisión de extremo a extremo:** crear compra con cuenta de prueba, comprobar importe exacto en billetera, mínimo de confirmaciones, sello horario del bloque, saldo de destino y activación en BD; casos de pago tardío, insuficiente, sobrepago, token falso, hash repetido, reorg, caída del RPC, órdenes concurrentes.
4. **Control de permisos:** RLS del usuario propietario, privilegios de servicio exclusivos para activación; comprobar funciones `SECURITY DEFINER`, especialmente las 39 observadas por el linter, sin eliminar accesos intencionales.
5. **Decisión explícita de lanzamiento:** mantener `BULLION_CRYPTO_CHECKOUT_ENABLED` apagado, direcciones deshabilitadas y formulario actual vigente hasta aprobar la prueba real. Publicar código **no implica habilitar cobros**.
6. **Conciliación de ingresos inesperados:** los tokens ajenos, pagos tardíos o de importes ambiguos no activan licencias. Agregar una cola de revisión de depósitos inesperados y procedimiento de reembolso/conciliación antes de operar.
7. **Operatividad:** alertas de cron fallido, orden en revisión, RPC inaccesible, ausencia de direcciones y confirmación de licencias.

## P1 — Conversión, marca y experiencia
1. **Telegram oficial en español:** sección premium de valor ("novedades, actualizaciones, guías") con botón "Entrar al canal", footer y `cta_telegram_channel`. No prometer beneficios, comunidad interactiva ni soporte exclusivo que el canal aún no ofrece. Evitar popups.
2. **Seguimiento de 3 solicitudes pendientes:** priorizar contacto útil, tiempos de respuesta, estado de última interacción y recordatorios pertinentes; no generar marketing no autorizado.
3. **Recorrido claro:** home → elegir plan → registrarse → comprar o solicitar cotización → ver estado → acceso habilitado. Minimizar pasos, errores y referencias inconsistentes a "solicitar" vs "comprar" al activar checkout.
4. **Indicadores comerciales:** altas, configuraciones, órdenes creadas, pagadas, activaciones, clic a Telegram y abandono. Panel de embudo separando solicitud, cliente pago y usuario con licencia manual.
5. **Registro/pagos:** mostrar contador de tiempo del pedido, instrucciones de exchange, aviso de comisiones de retiro, importe EXACTO en USDT, contrato/red y soporte. Añadir QR y recibo descargable sólo después de revisión del mecanismo de cobro.
6. **Confianza pública:** explicar qué es el software, qué se compra y cuáles son las condiciones de licencia; enlaces claros a ayuda, soporte, políticas y procesos comerciales.
7. **Riesgos de etiquetas Binance:** investigar y recurrir clasificaciones incorrectas con el proveedor; la rotación no reemplaza cumplimiento y transparencia. Nunca automatizar para evadir advertencias.

## P1 — Infraestructura y seguridad no críticas de forma inmediata
- Linter Supabase: `rls_enabled_no_policy` en 10 tablas; la mayoría se usa deliberadamente vía RPC. Documentar cuáles son privadas y comprobar permisos reales antes de agregar políticas innecesarias.
- `authenticated_security_definer_function_executable`: 39 funciones. Revisión función por función: autorización dentro de la función, roles EXECUTE, `search_path`, RPC expuestos; no concluir explotación automáticamente.
- Rendimiento: cinco índices FK faltantes; planificar índices cuando se compruebe el patrón de consultas. Dos políticas RLS con `auth.uid()` evaluado por fila.
- Comprobar regularidad de backups, restauración y separación DEV/PROD.
- Verificar permisos de administrador y MFA ya implementados; agregar pruebas de acceso a página `/admin/billeteras`.
- Revisar régimen de uso del plan Vercel: plan Hobby se describe para uso personal/no comercial; además el cron frecuente puede requerir Supabase Cron u otro mecanismo.

## P2 — Diseño, marketing y SEO
- Estética actual: negro/dorado y jerarquía de Dashboard ya consistente. Mantener foco en el botón principal y evitar más módulos compitiendo por atención en móvil.
- En móviles, separar claramente "Redes y Powers", "Último HIT", historial y acción de pago sin sobrecargar pantallas.
- Una tarjeta de Telegram cerca del Dashboard preview/final CTA es suficiente; no añadir múltiples banners adhesivos.
- El documento HTML declara `lang=en` en SSR. Cuando se cambia a español, revisar accesibilidad de `lang` y estrategia SEO con URLs localizadas (no sólo traducción por cliente).
- Revisar títulos/descripciones/OpenGraph para campañas en español y página de Telegram; usar imágenes OG de marca y verificar enlaces.
- Medir Core Web Vitals reales en celular, tamaño/compresión de imagen del Hero y cambios acumulados de layout antes de modificar animaciones.
- Reducir mensajes genéricos: indicar una acción concreta y beneficios precisos en cada sección.
- Añadir pruebas visuales responsive a 360/390/768/1280 px, enfoque visible, contraste y accesibilidad de botones.

## Prioridades recomendadas
**Fase A — ahora:** completar CI, auditar activación de licencias, confirmar las tres direcciones y su monitoreo en DEV, integrar comunidad, publicar únicamente con cobros apagados.
**Fase B — antes de recibir un peso:** configurar RPC + cron + Vault; probar 2–3 transferencias reales pequeñas controladas con consentimiento, cadena/contrato/confirmaciones, rollback y notificaciones; revisar política de depósitos anómalos; activar cobros explícitamente.
**Fase C — primeras ventas:** seguir conversiones, clientes/contactos, Telegram, comprobantes y métricas; simplificar onboarding.
**Fase D — escala:** más redes de pago si hay demanda, consolidación automática sólo cuando volumen y costos lo justifiquen, antifraude y contabilidad.

## Alcance y limitaciones de esta auditoría
- Auditoría de código, HTTP, esquema y configuración observable. No equivale a pentest, auditoría financiera o prueba visual completa en dispositivos.
- No se verificó el control de claves privadas ni se realizaron transferencias reales.
- No se habilitaron cobros ni se modificó la migración de checkout en la base de **producción**.
- El objetivo es un despliegue seguro por etapas, sin afirmar que un sistema de pagos está listo hasta verificar cada bloqueo P0.
