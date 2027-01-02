import type { Metadata } from 'next'
import { siteConfig } from '@/config'
import { ContactoForm } from './_components/ContactoForm'
import { Reveal } from '@/components/Reveal'

export const metadata: Metadata = {
  title: 'Contacto y Cotizaciones B2B',
  description:
    'Cotiza Gelpack Tres Osos, Freddo Box, sobres térmicos, placas térmicas e HidroMax 60 directo de fábrica en Lo Espejo, Santiago.',
  alternates: { canonical: '/contacto' },
  openGraph: {
    title: `Contacto y Cotizaciones | ${siteConfig.name}`,
    description:
      'Cotiza soluciones de cadena de frío directo de fábrica en Santiago, Chile. Respuesta en menos de 24 horas hábiles.',
    url: '/contacto',
  },
}

export default function ContactoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 md:px-12">
      <Reveal className="mb-16 max-w-2xl">
        <span className="mb-2 block font-mono text-label-sm font-bold uppercase tracking-widest text-tertiary">
          Contacto
        </span>
        <h1 className="linea-decorativa text-headline-lg-mobile text-primary md:text-headline-xl">
          Contáctanos
        </h1>
      </Reveal>
      <ContactoForm />
    </div>
  )
}
