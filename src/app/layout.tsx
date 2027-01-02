import type { Metadata } from 'next'
import Script from 'next/script'
import { Poppins, JetBrains_Mono } from 'next/font/google'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SmoothScroll } from '@/components/SmoothScroll'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { GA_MEASUREMENT_ID } from '@/lib/analytics'
import { siteConfig } from '@/config'
import { getAllServicios } from '@/lib/servicios'
import './globals.css'

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['500'],
})

export const metadata: Metadata = {
  title: {
    default: 'Soluciones de Cadena de Frío en Chile | Marea Alta',
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: siteConfig.name,
    url: siteConfig.url,
    images: [{ url: '/background/foto-principal.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
  },
}

const jsonLdGlobal = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/logos/logo-marea-alta.png`,
      email: siteConfig.contacto.email,
      telephone: siteConfig.contacto.telefono,
      sameAs: [siteConfig.redes.linkedin, siteConfig.redes.youtube],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${siteConfig.url}/#localbusiness`,
      name: siteConfig.name,
      url: siteConfig.url,
      telephone: siteConfig.contacto.telefono,
      email: siteConfig.contacto.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'José Joaquín Prieto 9001, Bodegas 11-12, Galpón 2',
        addressLocality: 'Lo Espejo',
        addressRegion: 'Región Metropolitana',
        addressCountry: 'CL',
      },
      openingHours: 'Mo-Fr 09:00-18:00',
      parentOrganization: { '@id': `${siteConfig.url}/#organization` },
    },
  ],
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // El Header es cliente y no puede leer el contenido: la lista del desplegable
  // de Servicios se resuelve aquí, en build.
  const servicios = await getAllServicios()
  const enlacesServicios = servicios.map((s) => ({ slug: s.slug, titulo: s.titulo }))

  return (
    <html lang="es-CL">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGlobal) }}
        />
        {/* Sin JS el IntersectionObserver nunca corre y los ~50 bloques
            envueltos en <Reveal> se quedarían en opacidad 0: la página se
            vería casi vacía. Esto los deja visibles y quietos. */}
        <noscript>
          <style>{`.al-ver,.al-ver-izq,.al-ver-der{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={`${poppins.variable} ${jetbrainsMono.variable} flex min-h-screen flex-col bg-background font-sans text-on-background antialiased`}
      >
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
        </Script>
        <SmoothScroll />
        <Header servicios={enlacesServicios} />
        <main className="flex-1 pt-20">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  )
}
