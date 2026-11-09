'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'
import { PostHogPrivacyStatus } from '@/components/posthog-privacy-status'

/** Product-specific tracking disclosure; not a replacement for legal terms. */
export default function MeasurementInformationPage() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <main className="mx-auto min-h-[65vh] max-w-3xl px-5 pb-20 pt-12 sm:px-8">
      <p className="eyebrow">BULLION · {es ? 'Datos y privacidad' : 'Data & privacy'}</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-foreground">
        {es ? 'Cómo medimos el funcionamiento del sitio' : 'How we measure site performance'}
      </h1>
      <div className="mt-7 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>{es
          ? 'BULLION utiliza Vercel Web Analytics para conocer el uso general del sitio. Esa medición es independiente de la integración opcional con PostHog.'
          : 'BULLION uses Vercel Web Analytics to understand overall site usage. This is separate from the optional PostHog integration.'}</p>
        <h2 className="font-display text-lg font-semibold text-foreground">PostHog</h2>
        <p>{es
          ? 'Si BULLION habilita PostHog, pedimos tu permiso antes de enviar eventos. Medimos acciones específicas, como hacer clic en un botón, y categorías generales de errores del navegador. Se utiliza un identificador seudónimo aleatorio; no incluimos correos, direcciones de billetera, saldos, datos de pago, mensajes de error, URLs completas ni contenido de formularios en los eventos. Como ocurre con cualquier petición web, PostHog puede recibir la dirección IP técnica de la conexión; su procesamiento depende de la configuración del proveedor.'
          : 'If BULLION enables PostHog, we ask for permission before sending events. We track specific actions such as button clicks and general browser error categories. A random pseudonymous ID is used; we exclude emails, wallet addresses, balances, payment details, error messages, full URLs, and form contents from event properties. As with any web request, PostHog can receive the connection IP address; its processing depends on the provider settings.'}</p>
        <p>{es
          ? 'No utilizamos grabaciones de sesiones, capturas de pantalla ni autoseguimiento de formularios mediante esta integración. Podés rechazarla o revocar tu permiso usando el control de privacidad que aparece cuando PostHog está configurado.'
          : 'This integration does not use session recordings, screen capture, or automatic form tracking. You may decline or revoke permission using the privacy control displayed when PostHog is configured.'}</p>
        <PostHogPrivacyStatus />
        <p>{es
          ? 'PostHog es un proveedor externo y puede procesar esos eventos en la región elegida para el proyecto (Estados Unidos o Unión Europea). Sus términos de retención dependen de su plan. Para consultas sobre privacidad, escribinos desde la página de contacto.'
          : 'PostHog is a third-party provider and may process events in the project’s selected region (US or EU). Retention depends on its plan. For privacy questions, contact us through the contact page.'}</p>
        <Link href="/contact" className="inline-block font-semibold text-gold hover:underline">
          {es ? 'Contactar a BULLION' : 'Contact BULLION'}
        </Link>
      </div>
    </main>
  )
}
