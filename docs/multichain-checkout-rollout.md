# BULLION — ampliación de medios de pago (preparación técnica)

Estado: **fase 1: catálogo y esquema inactivos**. La única ruta de cobro existente sigue siendo USDT sobre BNB Smart Chain (BEP20). No se activa automáticamente ningún método nuevo.

## Qué se incorporó

- Catálogo tipado `lib/crypto/payment-methods.ts` para identificador de activo, blockchain, contrato, decimales y formato de dirección.
- Nuevas tablas aisladas `crypto_payment_methods_v2` y `crypto_payment_receivers_v2`, con RLS, permisos públicos revocados, todas las filas deshabilitadas y sin direcciones receptoras.
- Pruebas para que un método planificado no pueda utilizar el checkout actual.
- Sin cambios a `crypto_checkout_orders`, escáner `scanCryptoOrders`, permisos ni liquidación `checkout_settle_verified_bep20`.

## Orden de implementación recomendado

1. **USDT/TRC20**: verificar una o varias direcciones TRON que controle BULLION (prefijo `T`), contrato oficial `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` (6 decimales), proveedor/indexador y paginación por dirección. Validar estado solidificado, fecha de transferencia, cantidad entera y unicidad del evento. Implementar conciliación ante pagos tardíos y revisión manual. Incorporar a interfaz **solo** después de pruebas mainnet.
2. **USDC/Base**: confirmar con el dueño las direcciones EVM `0x` bajo su control, cadena 8453, USDC nativo `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` (6 decimales). Construir escáner/confirmaciones específicamente para Base y precios/montos claros; distinguir USDC nativo de versiones puenteadas.
3. **USDT/ERC20**: Ethereum mainnet cadena 1, contrato `0xdAC17F958D2ee523a2206206994597C13D831ec7` (6 decimales). Verificar comisiones más altas y separarlo de los pagos en Base y BSC.
4. **BTC nativo**: crear direcciones Bitcoin, implementar cálculo de tipo de cambio con expiración y fuente fiable, índice UTXO y confirmaciones, sin usar mecanismos de ERC20.
5. Otras cadenas/activos: solamente cuando los métodos anteriores estén comprobados.

## Direcciones a solicitar al operador

- Para TRON, sugerir **tres direcciones receptoras TRC20** bajo control del operador. Una puede funcionar si se limitan las órdenes simultáneas, pero es menos flexible.
- Para Base y Ethereum, las **tres direcciones EVM `0x...` existentes podrían reutilizarse** *únicamente si* el operador verifica que controla esas cuentas y puede ver y mover los tokens en dichas redes.
- Para Bitcoin, direcciones BTC mainnet independientes, preferentemente derivadas de billetera propia mediante un procedimiento que preserve la privacidad (sin exponer frases semilla/clave privada).
- Nunca pedir contraseñas, frases semilla, claves privadas, archivos de billetera ni códigos de recuperación. Las direcciones son públicas; verificar su formato y control antes de habilitar.
- No se requieren tres aplicaciones de billetera: se requieren suficientes direcciones receptoras compatibles y controladas.

## Condiciones necesarias antes de habilitar método

- [ ] Dirección(es) verificada(s) con el propietario y activa(s) en red correcta.
- [ ] Contrato/token/decimales/cadena y proveedores de RPC/indexador contrastados con fuentes oficiales.
- [ ] Detección de pagos **solo del token correcto**, importe exacto y destinatario de la orden.
- [ ] Confirmaciones/finalidad independientes de cada blockchain y protecciones ante reorganizaciones.
- [ ] Liquidación atómica e idempotente, protección ante transacciones reutilizadas.
- [ ] Sistema de órdenes con método, red y cotización del pago almacenados; vencimiento y atención de pagos atrasados.
- [ ] Monitoreo, alertas y procedimientos de revisión manual.
- [ ] Prueba de transacción real desde una cuenta controlada, incluyendo importe incorrecto, red equivocada, orden vencida, doble evento y fallos de RPC.
- [ ] Activar método con interruptor específico solo tras pasar todas las pruebas; no anunciarlo antes.

Fuentes técnicas: documentación oficial TronGrid de transferencias TRC20; TronLink (contrato USDT TRON); Circle (USDC nativo en Base); documentación de la red correspondiente. Los videos externos del sitio son educativos y no sustituyen los datos de la orden BULLION.
