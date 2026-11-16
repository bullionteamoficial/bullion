# BULLION — Registro de activación comercial USDT BEP20 (2026-11-07)

## Autorización
El operador solicitó explícitamente habilitar el checkout de USDT BEP20 aunque todavía no se realizó una transferencia real de prueba en mainnet. Se explicó el riesgo de retraso o error en la detección y activación, y se conservó el flujo de soporte/manual.

## Infraestructura instalada
- Contrato fijado: Binance-Peg USDT en BNB Smart Chain, chain ID 56, 18 decimales.
- Direcciones públicas de recepción BULLION #1 / #2 / #3, habilitadas por coincidencia exacta con las direcciones del registro en Supabase PROD.
- `BULLION_CRYPTO_CHECKOUT_ENABLED=true` en el entorno Production de Vercel.
- Monitor de pagos Supabase `bullion-bep20-payment-scan` cada dos minutos con secreto del servidor y Vault.
- Precio cotizado por servidor, 12 confirmaciones, verificación exacta del evento `Transfer`, idempotencia de liquidación.
- La aplicación no guarda claves privadas, no realiza envíos ni consolidación automática.

## Observaciones
- Se han superado tests, TypeScript, build y tests SQL en la rama anterior de checkout/CTA.
- No se ha realizado ni documentado una compra real de prueba de extremo a extremo; por ello no se garantiza que la detección y liquidación no presenten fallos operativos.
- Las operaciones de importe distinto, red incorrecta, tardías o con error deben resolverse manualmente con soporte.
- Supervisar las primeras órdenes, respuestas del monitor, tabla de eventos de pago y estado de licencias.

## Comprobaciones después del despliegue
1. Confirmar Vercel Production READY y alias `bullionmining.app`.
2. Verificar 3 direcciones `is_enabled=true`; órdenes activas 0 antes de recibir pagos.
3. Comprobar respuesta protegida del cron y `enabled:true` en ejecuciones periódicas.
4. Verificar desde una cuenta normal que el checkout genera orden solo para configuraciones de precio definido y muestra dirección + importe exacto.
5. Primera microtransferencia consentida desde una cuenta controlada, supervisando confirmaciones y una única licencia.

## Interruptor de emergencia
- Para detener **nuevas compras**: modificar `BULLION_CRYPTO_CHECKOUT_ENABLED=false` en Vercel Production **y volver a desplegar**.
- También deshabilitar el acceso a las direcciones solo para NUEVAS órdenes, pero **no** deshabilitar una dirección que tenga una orden pendiente sin preparar un procedimiento alternativo de monitoreo/conciliación: el escáner omite direcciones deshabilitadas.
- Las órdenes ya emitidas no desaparecen con el interruptor: requieren monitoreo/atención manual.
- Ante respuestas 503 del monitor, no confirmar licencias manualmente sin prueba de transferencia verificada.
