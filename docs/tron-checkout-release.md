# BULLION — USDT TRC20 / TRON Mainnet

## Estado operativo
Implementación técnica: código de servidor, tablas, tres receptoras públicas, chequeo de recibos solidificados y pruebas locales. **No habilitar sin TronGrid API key, control de billeteras confirmado y prueba real supervisada.** El checkout BEP20 permanece sin cambios.

## Verificación actual de las tres cuentas (2026-11-07)
La consulta **solo lectura** a `walletsolidity/getaccount` de TRON Mainnet devolvió `activated=false` para las tres billeteras BULLION #1, #2 y #3. No basta con el formato/checksum correcto: deben activarse antes de abrir el cobro para asegurar que el operador pueda visualizar y mover los tokens.

Sin fondos de prueba del usuario: el canary de producción verificó exitosamente una **transferencia pública real** de USDT TRC20 con evento + cuenta + receipt solidificado, pero no se realizó una transferencia a una billetera de BULLION. No afirmar validación completa de depósitos propios o activaciones reales de licencia desde una transferencia mainnet.

**Bloqueo adicional en el API:** aunque alguien active el feature flag y habilite las filas SQL por error, `POST /api/checkout/tron` no asignará ninguna orden si alguna receptora habilitada no está activada on-chain. No se requieren claves privadas en el servidor.

## Red / activo
- Blockchain: TRON Mainnet.
- Activo: USDT TRC20, contrato `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t`, **6 decimales**.
- Las direcciones se validaron localmente con Base58Check/mainnet:
  - BULLION #1: `TSwArGQ4PcX63PXTsHF2RRbMdd7ccKnM4S`
  - BULLION #2: `TTuhEmLLSHuWtq48NQDmE2bvTSaHuEaAAt`
  - BULLION #3: `TP6C8ooCLbSP3ZB1TDkgKGCetSEhQqgjkM`
- Nunca introducir frases semilla ni claves privadas en Supabase, Vercel o GitHub.

## Backend
- Tablas nuevas `crypto_tron_orders` y `crypto_tron_events`; solo rol de servidor, RLS, índices parciales por usuario/receptora, tx hash+log index únicos.
- Recibos basados en transferencias descubiertas vía TronGrid `/v1/accounts/{address}/transactions/trc20?only_confirmed=true&only_to=true&contract_address=...`.
- Los eventos del indexador son **indicios**. La confirmación se realiza además con `/walletsolidity/gettransactioninfobyid` (bloque solidificado), exigiendo `receipt.result=SUCCESS`, ID de tx idéntico, log TRC20 de contrato real, destinatario, importe base-unit de 6 decimales y fecha elegible.
- RPC `checkout_settle_verified_tron` disponible exclusivamente a `service_role`, transacción atómica de activación y unicidad de evento.
- Cron existente `/api/cron/crypto-payments` cada dos minutos ejecuta scanners BEP20 y TRC20 independientemente; falla con 503 ante errores y registra el circuito afectado.
- Las operaciones con importe distinto, fuera de plazo o con conflicto de licencia pasan a `review`; no acreditarlas manualmente sin verificación.

## Configuración pendiente para habilitar TRC20
1. Obtener TronGrid API key de `https://www.trongrid.io/` (proveedor oficial); guardarla en Vercel Production como `BULLION_TRON_API_KEY` con tipo secreto. No enviarla por chat.
2. Verificar posesión de las 3 billeteras TRON en el dispositivo Trust Wallet, usando solo direcciones públicas.
3. Ejecutar pruebas unitarias, SQL local, build y pruebas HTTP con key, observando que `/api/checkout/tron` no se pueda usar por usuarios no autenticados.
4. Aplicar migración `20261107000400_tron_usdt_checkout.sql` en Supabase PROD y verificar tres receptoras con `is_enabled=false` inicialmente, sin alterar los pedidos BEP20 existentes.
5. Tras primera prueba mainnet consentida y supervisada, habilitar `crypto_payment_methods_v2.is_enabled=true` solo para `usdt-trc20` y las tres direcciones receptoras autorizadas en `crypto_payment_receivers_v2`.
6. Configurar `BULLION_TRON_CHECKOUT_ENABLED=true` para Production y **redeplegar**, verificando el checkout y el cron con `tron.enabled=true`.
7. Crear orden TRON de prueba con precio real de licencia; enviar **exactamente** el importe mostrado, no el importe sin sufijo de identificación. Confirmar que el monitor observa un recibo solidificado y emite una sola licencia.
8. Verificar cron, logs, no duplicados y soporte para pago tardío/diferente, y posteriormente permitir compras públicas.

## Seguridad y reversión
- `BULLION_TRON_CHECKOUT_ENABLED=false` + redesplegar detiene órdenes nuevas; mantener `BULLION_TRON_API_KEY` para monitorear las ya creadas.
- No deshabilitar receptora de una orden en curso antes de conciliación; en TRON el monitor sigue leyendo las órdenes existentes aunque la receptora esté deshabilitada para compras nuevas.
- No usar `usdt-trc20` como equivalente a BEP20: direcciones y blockchain diferentes.
- No confundir la etiqueta Network BTC/ETH/etc. de la licencia con la blockchain usada para pagar.
- El API key de un proveedor público puede tener límites/caídas. Implementar escalamiento y alerta de errores HTTP 503 antes del lanzamiento de alto volumen.

Fuentes oficiales:
- https://developers.tron.network/docs/get-trc20-transaction-history
- https://developers.tron.network/reference/gettransactioninfobyid-1
- https://developers.tron.network/docs/confirmation-semantics
- https://docs.tronlink.org/reference/networks/
