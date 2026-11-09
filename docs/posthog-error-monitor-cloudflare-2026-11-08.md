# BULLION · Auditoría e integración observabilidad, PostHog y Cloudflare
**Fecha:** 8 noviembre 2026 · **Objetivo:** cero gastos, sin pagos, sin cambios de DNS.

## Decisión técnica
- **PostHog**: incorporación opcional, por defecto apagada. Se integra únicamente el envío de eventos explícitos mediante la API de captura HTTPS de PostHog, sin cargar su JavaScript externo. Usa el plan Free (sin tarjeta): 1.000.000 eventos/mes según https://posthog.com/pricing. Al llegar al cupo gratuito, el servicio puede dejar de ingerir eventos; **no habilitar pay-as-you-go ni ingresar tarjeta**. Hay una sola implementación de capture en `lib/posthog-lite.ts`.
- **Monitoreo de errores**: se mantiene **Vercel Runtime Errors** para errores del servidor; si se configura PostHog, se envía una categoría agregada `client_error` para errores de navegador, **sin mensaje, URL, stack, entrada de formulario, correo, usuario ni billetera**. No se instala Sentry porque duplicaría monitoreo y agregaría superficie, configuración y riesgo de costos.
- **Grabaciones de sesión**: **NO habilitadas**. La aplicación maneja registros, billeteras, solicitudes y estados privados que podrían quedar expuestos en replay. Para grabar sesiones habría que integrar el SDK oficial, obtener consentimiento específico, bloquear pantallas privadas y probar en navegador que no sale ningún dato sensible. El plan gratuito de PostHog incluye hasta 5000 grabaciones mensuales, pero esta cifra no justifica activarlas.
- **Cloudflare**: no se modifica el DNS ni se cambia el hosting ni el registrador. Cloudflare DNS tiene plan gratuito; Vercel desaconseja colocar el proxy naranja delante de su CDN, porque degrada señales de IP/bot y añade latencia. Si se decide conectar una cuenta, migrar DNS solo con los registros exactos del dominio y usando **DNS only (nube gris)**. En este escenario Cloudflare no aporta su WAF al tráfico HTTP; la protección HTTP sigue en Vercel.

## Archivos y medidas implementadas
- `lib/posthog-lite.ts`: adaptador sin SDK ni dependencia adicional, con token público, región US/EU, bandera de operador, consentimiento afirmativo persistido, identificador anónimo aleatorio y datos de evento restringidos a `location`, `area` y `kind` (valores alfanuméricos cortos). Ningún evento ni ID previo al consentimiento. Si se revoca, se elimina el ID.
- `components/posthog-consent.tsx`: panel opt-in revocable en español/inglés, renderizado solo si la integración está configurada. Monitorea únicamente categoría de error, no su contenido.
- `app/layout.tsx`: monta consentimiento y monitor dentro de `LanguageProvider`.
- `lib/analytics.ts`: mantiene Vercel Analytics, y solo duplica eventos explícitos hacia PostHog **si** hay token válido, bandera activada y consentimiento. Esta duplicación intencional permite comparar los embudos entre proveedores; no se instalan dos SDKs automáticos.
- `proxy.ts`: Content-Security-Policy sigue estricta; añade solo `connect-src https://us.i.posthog.com` o `https://eu.i.posthog.com` cuando está configurado el operador. No amplía `script-src`, `worker-src` ni `frame-src`.
- `tests/posthog-privacy.test.ts`: verifica los límites de privacidad.

## Configuración necesaria PARA ACTIVAR (no realizada automáticamente)
1. Crear cuenta Free en https://posthog.com/signup (no introducir tarjeta ni contratar extras). Crear proyecto **BULLION Production**.
2. En la configuración del proyecto, copiar únicamente **Project token** público (normalmente comienza con `phc_`) y anotar región US o EU. **No** compartir claves privadas/personales `phx_`, `phs_` ni tokens de acceso.
3. En Vercel Project → Settings → Environment Variables añadir para Production:
   - `NEXT_PUBLIC_BULLION_POSTHOG_ENABLED=true`
   - `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<token público del proyecto>`
   - `NEXT_PUBLIC_POSTHOG_REGION=us` o `eu`
   - Volver a desplegar, verificar `Content-Security-Policy`, banner de consentimiento, opt-in y evento `analytics_opt_in` en PostHog. Probar que rechazo = **0 peticiones a PostHog** y que tras revocación dejan de salir eventos.
4. Antes de publicitar el servicio, actualizar el texto de privacidad para informar sobre PostHog (finalidad, datos, proveedor, retención y revocación). Si hay obligación de obtener consentimiento de cookies/analítica en jurisdicciones objetivo, este banner es la puerta inicial; verificar legalmente los requisitos aplicables. Mantener replays desactivados.
5. No habilitar grabaciones, extensiones experimentales, captación automática de formularios, personas con email, IP, source maps ni flags de autorización.

## Cloudflare — evaluación y plan de migración seguro (NO aplicado)
- Cuenta de Cloudflare Free con acceso al dominio `bullionmining.app` **solo si se decide cambiar de DNS**. No se necesita para ejecutar PostHog ni monitoreo de Vercel.
- Antes de cambiar NS: exportar o registrar **todos** los A/AAAA/CNAME, TXT de verificación, MX, SPF, DKIM, DMARC y subdominios; recopilar los valores actuales desde el registrador y Vercel Domain Settings. **No inventar IP, CNAME o nombres NS**.
- Agregar dominio a Cloudflare Free, importar y contrastar todos los registros. Mantener registros del sitio **DNS only (nube gris)**. Cambiar nameservers en registrador únicamente cuando todo coincida, en una ventana supervisada y con posibilidad de revertir.
- Comprobar `https://bullionmining.app`, `https://www.bullionmining.app`, registro/login, callbacks Auth, correo, checkout BEP20 y cron; confirmar TLS y emisión de certificados de Vercel. Si falla, revertir la delegación.
- No activar Cloudflare proxy, caching de HTML autenticado, reglas WAF duplicadas ni funciones pagas.
- Fuente: https://vercel.com/kb/guide/vercel-waf-vs-cloudflare-waf y https://developers.cloudflare.com/dns/faq/

## Condiciones de entrega
- No se envían datos a PostHog hasta que exista una cuenta, un token público válido, habilitación expresa del operador y consentimiento del visitante.
- Sin cuenta de Cloudflare conectada, **no se modifican nameservers**.
- No hay gastos ni pagos, no cambia checkout BEP20/TRC20, no se envían correos.
- La medición real en PostHog **no puede validarse** antes de que el usuario conecte su cuenta Free.

## Integridad del despliegue
- Revisión y cambios integrados mediante [PR #105](https://github.com/bullionteamoficial/bullion/pull/105).
- La compilación preview del commit revisado pasó las pruebas de aplicación, de seguridad y TypeScript en Vercel; la activación de PostHog permanece bloqueada por bandera y ausencia de token.

## Verificación final de activación (9 de noviembre de 2026, 02:40 UTC)
- La cuenta PostHog fue conectada y se verificó que el proyecto alojado en US Cloud admite el endpoint HTTPS de captura.
- En DEV se envió **un evento sintético de prueba** (sin información personal), con `api_key`, `distinct_id` de prueba y `$process_person_profile=false`. El endpoint devolvió `HTTP 200 {"status":"Ok"}` y el evento `bullion_dev_integration_probe` apareció en el esquema de eventos consultado desde PostHog.
- El payload del cliente se corrigió para usar el campo documentado `api_key` (PR #106). El aviso de privacidad ahora distingue datos expresamente enviados de la IP técnica visible durante una solicitud HTTPS (PR #107).
- Se configuraron `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_REGION=us` y `NEXT_PUBLIC_BULLION_POSTHOG_ENABLED=true` para Preview **y Production** en Vercel. El token del proyecto es público, pero no se incorpora al repositorio.
- Último despliegue validado: commit `748fd9d021e5750e0398a5df72e92e7ae7cb2db8`, Vercel Production **READY**. `/medicion`, `/` y `/register` respondieron HTTP 200, con el host HTTPS de PostHog incluido solo en `connect-src` de CSP.
- Se verificaron dominios principales y `www` con `verified=true`; `www` redirige a apex con HTTP 308. No hubo nuevos errores de runtime en la ventana consultada de una hora.
- **Aviso de privacidad:** la ingesta de PostHog continúa bloqueada por persona hasta el consentimiento explícito. La bandera global habilitada **no equivale** a consentimiento universal. Replays, SDK de autocaptura y captura de formularios siguen deshabilitados.
- El proyecto PostHog tenía `anonymize_ips=false` cuando se consultó. No se alteraron sus opciones administrativas sin autorización específica; el aviso informa sobre posible procesamiento de IP técnica en las conexiones. Para anonimizar IPs en el propio proyecto se requiere revisar y aprobar esa opción por separado.
- **Límite de prueba:** la captura sintética en DEV confirma el contrato HTTP, pero no constituye un test de interacción real de una persona en navegador tras aceptar o rechazar. La comprobación visual/interactiva puede realizarse con DevTools en el navegador cuando se necesite.
- **Cloudflare:** no se creó cuenta, no se alteraron DNS ni nameservers, y no se instaló un segundo proxy. Se mantiene DNS y WAF de Vercel; Cloudflare queda como opción futura, no como impedimento para el lanzamiento.
- **Coste:** USD 0 de cargos o pagos realizados. PostHog Free ofrece un millón de eventos mensuales y, sin tarjeta/pago habilitado, detiene la ingesta sobre los límites en vez de cobrar automáticamente.
- Referencias: https://posthog.com/docs/api/capture#single-event · https://posthog.com/pricing · https://vercel.com/kb/guide/vercel-waf-vs-cloudflare-waf
