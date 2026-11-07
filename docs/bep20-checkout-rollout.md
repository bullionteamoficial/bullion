# BULLION — Checkout USDT BEP20 | Manual de puesta en producción
Estado: **Base de datos validada en BULLION DEV; producción NO habilitada para cobros**.
Fecha: 2026-11-07. PR de desarrollo #82.

## Arquitectura ya programada
- Tres direcciones públicas Trust Wallet etiquetadas BULLION #1/#2/#3; precargadas en DEV con `is_enabled=false`.
- Contrato estricto `0x55d398326f99059ff775485246999027b3197955` (Binance-Peg USDT, BNB Smart Chain, chain ID 56, 18 decimales). Un nombre de token similar NO es suficiente.
- Reutilización de direcciones, con **una orden pendiente por dirección**, rotación por menor uso y un importe único de 0,01 a 0,99 USDT por encima de la tarifa, claramente indicado. El importe exacto nunca se repite en esa dirección.
- Órdenes que vencen se mantienen en cuarentena durante 72 horas antes de ofrecer esa dirección a una nueva compra. Transferencia posterior al plazo → revisión, jamás activación automática.
- Confirmación por transacción exitosa, Transfer log específico del contrato, receptor, monto exacto, índice log, bloque y 12 confirmaciones. El bloque minado debe pertenecer al período de pago; hay 24 horas de gracia para confirmar operaciones minadas a tiempo.
- `checkout_settle_verified_bep20` registra evento único, entitlements y licencia en una transacción de PostgreSQL. Solo servicio de confianza puede ejecutarla.
- `/admin/billeteras`: saldo USDT/BNB actual en cadena, total, nombre/dirección de billetera, últimos pedidos con estado y enlace a BscScan. Saldo ≠ ingresos por ventas.
- `/api/checkout` funciona solo tras habilitar explícitamente el interruptor privado de cobros; en caso contrario 503. Cliente sin licencia usa el formulario comercial actual.

## Variables privadas de servidor
```
BULLION_CRYPTO_CHECKOUT_ENABLED=false
BULLION_BEP20_TOKEN_CONTRACT=0x55d398326f99059ff775485246999027b3197955
BULLION_BEP20_RPC_URL=https://<your-trusted-bsc-mainnet-jsonrpc>
BULLION_CRYPTO_CRON_SECRET=<strong-unique-token>
```
No publicar RPC autenticado ni tokens; la clave de Supabase `service_role` sigue solo en servidor.
No reutilizar `CRON_SECRET` de correos. No subir frases semilla ni claves privadas.

## Instalación y pruebas
1. Aplicar las migraciones `20261107000100_crypto_checkout_foundation.sql` y `20261107000200_bep20_wallet_watchlist.sql` únicamente en un ambiente de prueba. Ambas se probaron en BULLION DEV.
2. Ejecutar `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm db:start`, `pnpm db:reset`, `pnpm db:test`. Revisar CI antes del merge.
3. Verificar control de cada cuenta de Trust Wallet en una pantalla que identifique las tres billeteras; no requerir su recuperación ni transferir fondos para probar formato/visibilidad.
4. Elegir un RPC HTTPS confiable con rate limits y tiempos de respuesta apropiados para producción; comprobar `eth_chainId=0x38`, `decimals()=18` y contrato.
5. Preparar un programador de alta frecuencia. Si se usa Supabase Cron, configurar `pg_cron`, `pg_net` y Vault y revisar `supabase/manual/bep20-payment-scheduler.sql`; no habilitarlo en producción sin revisar secretos, frecuencia y observabilidad. Un cron diario no cumple la promesa de activación automática rápida.
6. Ensayar primero con cuentas y fondos de prueba. En mainnet realizar solo microtransacciones aprobadas por el propietario: exacta; insuficiente/sobrante; contrato erróneo; dirección distinta; repetida; fuera de plazo; caída de RPC; monitor solapado; carga concurrente; problemas de gas/fee Binance; activación y reintento sin duplicar.
7. Conciliar operaciones con BscScan y registro interno. Crear alertas para `review`, cron fallido, RPC no disponible y entradas inesperadas. Documentar reembolso/revisión.
8. Solo después del visto bueno escrito, activar direcciones en BD (`is_enabled=true`) y `BULLION_CRYPTO_CHECKOUT_ENABLED=true`; dar soporte a clientes en primer uso, supervisar en tiempo real.

## Riesgo y operación
- El importe identificador, hora y dirección reducen confusiones pero no prueban identidad del emisor de forma infalible. No aceptar automáticamente un pago dudoso.
- No mover fondos automáticamente. El saldo se consulta con `eth_call`, sin permisos de firma.
- Si un exchange advierte sobre una dirección, detener transferencia, documentar la alerta y solicitar revisión al proveedor; la rotación no elimina clasificaciones de riesgo.
- La consolidación manual requiere BNB gas y control seguro de las tres billeteras.
- Si cualquier prueba falla, mantener el checkout desactivado; revertir el frontend es seguro porque el flujo de solicitud anterior sigue disponible.
