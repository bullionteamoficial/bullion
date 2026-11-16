# BULLION — auditoría y optimizaciones de rendimiento
**Fecha:** 9 de noviembre de 2026 (UTC) · **Política:** sin fondos, sin servicios pagos, sin cambios de pago ni licencias.

## Alcance y línea base
Se revisaron los cinco puntos solicitados: carga progresiva, compresión y tamaño de respuestas, estrategia de render y caché, consultas/escrituras Supabase, y cascadas de red.

Datos verificados ANTES de los cambios:
- `GET /`: 200, **144.870 bytes** de HTML sin compresión.
- `GET /plans`: 200, **89.815 bytes** de HTML sin compresión.
- `GET /how-it-works`: 200, **79.647 bytes** de HTML sin compresión.
- Con `Accept-Encoding: gzip`, Vercel devuelve `Content-Encoding: gzip` en `/` y `/plans`. El capturador `pg_net` no expuso el tamaño binario transferido, por lo que **no se presenta un ratio inventado**.
- Las páginas públicas devolvían `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` y `x-vercel-cache: MISS`. El CSP usa un **nonce por request**, por lo que prerenderizar HTML público sin revisar CSP/SSR podría bloquear la hidratación del cliente.
- `GET /api/checkout` sin sesión respondió 401, como se espera.
- El middleware verificaba `supabase.auth.getUser()` en **todas** las rutas públicas que alcanzan proxy, aunque las páginas públicas ya hacían otra consulta independiente de autenticación en `app/(site)/layout.tsx`. Esto introduce dos viajes de red redundantes para cargar cada página pública.
- `components/dashboard-preview.tsx` era un módulo cliente grande (~24 KB de código fuente) que la portada importaba desde el inicio y cuyo subcomponente animado se montaba aunque estuviera por debajo de la zona visible. No se confunde tamaño de fuente con bytes transferidos.
- Revisión read-only de `extensions.pg_stat_statements` en Supabase DEV: RPC `is_admin` con 120 llamadas promedio ~1,39 ms en BD; consultas administrativas observadas en el orden de ~8–11 ms de ejecución BD en las muestras disponibles. Esto **no** incluye latencia HTTP de extremo a extremo y no justifica agregar Redis, bulk inserts ni índices a ciegas.
- `lib/supabase/admin-overview.ts` ejecutaba secuencialmente dos RPCs independientes.

## Cambios de código implementados, reversibles
1. **Autenticación pública sin roundtrips de servidor:**
   - `app/(site)/layout.tsx` ya no invoca `createClient`/ `auth.getUser` por visita. Usa un `PublicAuthProvider` de navegador compartido por `Navbar` y `MobileCtaBar`.
   - `lib/supabase/proxy.ts` conserva `auth.getUser` para `/dashboard`, pero en páginas públicas emite la respuesta sin consulta GoTrue. `/admin` sigue con `requireAdmin`; las APIs financieras conservan su autenticación.
   - `await headers()` conserva SSR dinámico para la política CSP y nonce, **sin habilitar caché de datos personales**.
   - Los CTAs públicos no muestran estados incorrectos mientras resuelven la sesión: renderizan un placeholder visual breve.
2. **Carga progresiva:** `app/dashboard/loading.tsx` introduce una pantalla de transición accesible sin revelar ni inventar datos personales. No cambia cálculo, retiros ni licencias.
3. **Módulo animado de la portada diferido:** `components/deferred-dashboard-preview.tsx` carga el demo interactivo solo cerca del viewport (`IntersectionObserver` con margen de precarga) o ante salto a `#dashboard-demo`; incluye fallback sin desplazamiento abrupto. No cambia `/dashboard` privado.
4. **Eliminar cascada de red en admin:** `lib/supabase/admin-overview.ts` ejecuta `admin_license_overview` y `admin_license_metrics` en paralelo con `Promise.all`, conserva manejo de errores y resultados.
5. **No cambios innecesarios:** Vercel ya comprime HTML por HTTP; no se agregó un segundo compresor. No se cambió `Cache-Control` de dashboard, panel, autenticación ni pagos. No se crearon migraciones, políticas, índices, tablas, colas, tareas programadas ni transacciones financieras.

## Pruebas
- `tests/performance-public-auth.test.ts` verifica que las páginas públicas no hacen verificación servidor, que dashboard y checkout mantienen autenticación, que el layout conserva CSP dinámico, que la sesión pública se sincroniza con el cliente, que el skeleton no muestra datos privados y que las lecturas independientes del admin se ejecutan en paralelo.
- Agregado test de carga del demo: código dividido con `next/dynamic`, IntersectionObserver y soporte para enlace directo.
- Vercel Preview del commit `4d62555d5679828ab7d7bb2fea5325a05f623e95` resultó **READY**, superando `pnpm test && pnpm typecheck && next build`.
- No se realizaron requests autenticadas con cuentas reales ni transacciones; no se realizaron pruebas de estrés que pudieran afectar cuotas o disponibilidad.

## Límites honestos de la medición
- La auditoría aporta peso HTML, cabeceras, verificación de compresión, patrón de cascadas y tiempos medios observados de BD. No se obtuvo una medición reproducible de TTFB/LCP antes y después bajo mismas condiciones de navegador y red, por lo que **no se asegura una mejora porcentual de velocidad**.
- No se activó caché de HTML público porque depende de CSP nonce por request. Para tener ISR/HTML estático habría que rediseñar estrictamente la política CSP y validar scripts de Next.js sin exposición de estado de usuario.
- No se optimizó la imagen `public/images/bullion-mask.png` (1.382 KB de fichero según GitHub) ni cambió `next/image` de modo global: ello requiere una prueba de calidad visual y de cuota de transformaciones sin gastos.
- En BD, las funciones RPC ya encapsulan transacciones importantes y las consultas observadas no justifican escrituras masivas adicionales ni cambios en pagos.

## Riesgos y controles
- **Autenticación**: El texto del menú público puede venir del estado de sesión del navegador, pero **nunca autoriza acceso**. El servidor sigue verificando `/dashboard`, `/admin` y los endpoints de compra.
- **CSP**: Se mantiene nonce dinámico. No se activa CDN/ISR sobre páginas personalizadas.
- **Dev / Preview**: las pruebas automáticas bloquean publicaciones fallidas. La primera versión del test falló por una palabra en un comentario de la pantalla de carga; se corrigió y la preview final pasó.
- **Monitoreo**: Vercel Analytics y PostHog consentido siguen intactos. Ningún cambio a TRC20/BEP20 ni billeteras.

## Referencias de proyecto
- Código: https://github.com/bullionteamoficial/bullion
- Sitio: https://bullionmining.app
- Guía de Next.js: https://nextjs.org/docs/app/building-your-application/configuring/content-security-policy

## Comprobaciones después de publicar
- Versión de producción `931c6f5df8334ccca60770a921657ac681e0f152` (Vercel `READY`).
- Mismas rutas, de nuevo sin compresión de cuerpo HTTP: `/` **119.285 bytes** frente a 144.870 antes; reducción de **25.585 bytes (17,66%)** de HTML bruto. No equivale automáticamente a una mejora de 17,66% en TTFB/LCP.
- `/plans`: **89.793 bytes** frente a 89.815 antes; `/how-it-works`: **79.625 bytes** frente a 79.647; ambos sin cambios materiales.
- Home/planes/how-it-works: HTTP **200**. `/dashboard` sin sesión conserva redirección a `/login?next=%2Fdashboard`; `/api/checkout` sin sesión responde **401**.
- Se conserva `Cache-Control: private, no-cache, no-store` para HTML público por CSP nonce y `private, no-store` en dashboard.
- Vercel Runtime Errors: ningún error nuevo en ventana consultada de una hora.
- No se hicieron cambios de datos ni de métodos de pago durante el release.
