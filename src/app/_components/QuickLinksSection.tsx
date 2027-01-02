import Link from 'next/link'
import { siteConfig } from '@/config'
import { ArrowRightIcon } from '@/components/icons'
import { Reveal } from '@/components/Reveal'
import { TrackLink } from '@/components/TrackLink'

const links = [
  { label: 'Cotización Rápida', href: '/contacto' },
  { label: 'Catálogo de Productos', href: '/productos' },
]

export function QuickLinksSection() {
  // wa.me exige el número solo con dígitos y código de país, sin '+' ni espacios.
  const whatsapp = `https://wa.me/${siteConfig.contacto.telefono.replace(/\D/g, '')}`

  return (
    <section className="bg-primary">
      <div className="mx-auto max-w-7xl px-4 md:px-12">
        <div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {links.map((item, indice) => (
            <Reveal key={item.label} retraso={indice * 120}>
              <Link
                href={item.href}
                className="item-interactivo-oscuro group flex h-full items-center justify-between p-5 md:p-6"
              >
                <span className="font-medium text-white">{item.label}</span>
                <ArrowRightIcon className="h-5 w-5 text-primary-container transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          ))}
          <Reveal retraso={240}>
            <TrackLink
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              eventName="click_whatsapp"
              eventParams={{ location: 'quick_links' }}
              className="item-interactivo-oscuro group flex h-full items-center justify-between p-5 md:p-6"
            >
              <span className="font-medium text-white">Contáctanos por WhatsApp</span>
              <ArrowRightIcon className="h-5 w-5 text-primary-container transition-transform duration-300 group-hover:translate-x-1" />
            </TrackLink>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
