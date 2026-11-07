# BULLION · Cierre técnico del checkout (7 noviembre 2026)

## Objetivo
Tener USDT BEP20 y tres direcciones reutilizables bajo control del usuario, con conciliación en cadena y activación de licencia; sin mover los fondos automáticamente y **sin habilitar cobros reales hasta una prueba completa autorizada**.

## Comprobaciones reales realizadas
- Los tests de verificación de pagos, TypeScript, build Next.js y tests transaccionales de Supabase **pasaron** en las PR #84 y #85.
- Base PROD: 3 direcciones registradas, **0 habilitadas**, 0 órdenes reales, RPC de liquidación inaccesible para `authenticated`.
- BULLION DEV: 3 direcciones, todas deshabilitadas; SQL checkout probado con nuevos usuarios descartables.
- Desde BULLION DEV se invocó directamente el RPC gratuito PublicNode `https://bsc-rpc.publicnode.com` mediante `pg_net`: `eth_chainId=0x38`, `decimals()=18` para contrato fijado y `eth_getLogs` respondieron HTTP 200. Esto NO demuestra SLA ni sustituye pruebas de transferencia.
- Se mantiene flag de Vercel `BULLION_CRYPTO_CHECKOUT_ENABLED=false` (producción).
- Balance de billeteras usa RPC read-only separado `https://bsc-dataseed.bnbchain.org`; la recepción necesita RPC compatible con logs. No se usan claves privadas.

## Cambios del último endurecimiento
1. `assertPaymentRpcReady`: un intento de crear orden verifica red 56, 18 decimales del contrato fijado y soporte real de `eth_getLogs` del proveedor; si no responde, no se crea orden ni se muestra una dirección.
2. Un `BALANCE_READ_RPC_URL` independiente habilita lectura de USDT y BNB en `/admin/billeteras` sin habilitar pagos.
3. Cada `Transfer` tiene `expectedLogIndex`; si una TX incluye dos logs parecidos sólo se procesa el log correcto, con test de regresión.
4. Pantalla de compra: monto base congelado de la orden, estado de revisión, copiar importe preciso, enlace a transacción de BscScan.
5. Panel administrador: prueba read-only del proveedor de pagos y muestra resultado sin exponer credenciales.
6. `BULLION_CRYPTO_CRON_SECRET` dedicado en Vercel y Supabase Vault; extensiones `pg_cron` y `pg_net` instaladas, sin claves ni frases semilla en el código.

## Programador automático — INSTALADO y COMPROBADO
- Cron de Supabase activo: `bullion-bep20-payment-scan` en frecuencia **cada 2 minutos**; `pg_cron` + `pg_net`.
- Endpoint autenticado: `GET https://bullionmining.app/api/cron/crypto-payments`. Se usa un secreto exclusivamente cripto, cifrado en Supabase Vault y como variable sensible de Vercel; no se copia a GitHub.
- Evidencia de 2026-11-07: **4 ejecuciones programadas exitosas, 0 fallidas** y respuestas HTTP 200 con `{"enabled":false,"checked":0,"settled":0}`.
- Checkout mantiene `BULLION_CRYPTO_CHECKOUT_ENABLED=false` y las tres billeteras `is_enabled=false`; ejecutar el cron no acepta ni procesa compras.
- PublicNode respondió a `eth_chainId`, `eth_call` (18 decimales) y `eth_getLogs` tanto desde BULLION DEV como desde producción. El plan gratuito puede limitar consultas; medir errores, latencia y caídas antes de habilitar cobros y pasar a un RPC con SLA si fuera necesario.
- Detener monitor: `select cron.unschedule('bullion-bep20-payment-scan');` en Supabase por operador autorizado.

## ÚLTIMA comprobación pendiente ANTES de habilitar cobros
Una compra controlada y autorizada con una cuenta de prueba y cantidad pequeña en mainnet, verificando:
1. Orden creada, importe exacto y una de las tres direcciones visibles.
2. Envío real desde un exchange/billetera a la dirección bajo control del operador; verificar TX en BscScan.
3. Transacción detectada desde el proveedor de pagos, bloque/confirmaciones/token/destino/importe correctos.
4. Emisión exacta de UNA licencia y sus permisos; orden activada y auditoría, sin duplicados en reintentos.
5. Caso de envío tardío, tx repetida, monto incorrecto, RPC caído y recuperación segura.
6. Inspección de saldos finales de la dirección y comparación con libro de órdenes.

**Sin esta prueba no es correcto declarar los cobros operativos.** No se enviaron fondos durante la preparación del código y la infraestructura.

## Experiencia y marketing
- Telegram de anuncios en español: `https://t.me/+uJCeckOI9SMzOWYx` en la portada, medido con evento `cta_telegram_channel` y footer.
- Prioridad comercial: gestionar 3 solicitudes pendientes y facilitar compra al usuario que no conoce USDT BEP20.
- La auditoría de producto previa está en `docs/auditoria-integral-bullion-2026-11-07.md`.

## Política de seguridad
- Las direcciones son públicas; nunca compartir claves privadas ni seed phrases.
- Las advertencias de Binance requieren revisión, nunca rotar direcciones con el fin de eludir alertas.
- La rotación 3-address es por disponibilidad, una orden abierta por billetera, importes identificadores no reutilizados, pagos tardíos a revisión.
- Consolidación de fondos MANUAL por ahora: USDT recibido queda en la billetera de destino, no se reúne automáticamente.
