import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { siteConfig } from '@/config'
import { getAllNoticias } from '@/lib/noticias'
import { formatFecha } from '@/lib/formatFecha'
import { Reveal } from '@/components/Reveal'

export const metadata: Metadata = {
  title: 'Noticias y Guías de Cadena de Frío',
  description:
    'Casos de éxito, guías técnicas y novedades sobre cadena de frío, control de calidad ISO 9001 y embalaje térmico en Chile.',
  alternates: { canonical: '/noticias' },
  openGraph: {
    title: `Noticias y Guías | ${siteConfig.name}`,
    description:
      'Casos de éxito, guías técnicas y novedades sobre cadena de frío y embalaje térmico en Chile.',
    url: '/noticias',
  },
}

export default async function NoticiasPage() {
  const noticias = await getAllNoticias()

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 md:px-12">
      <Reveal className="mb-16 max-w-2xl">
        <span className="mb-2 block font-mono text-label-sm font-bold uppercase tracking-widest text-tertiary">
          Novedades
        </span>
        <h1 className="linea-decorativa text-headline-lg-mobile text-primary md:text-headline-xl">
          Noticias
        </h1>
        <p className="mt-4 text-on-surface-variant">
          Actualidad, novedades y avances de Marea Alta.
        </p>
      </Reveal>

      {noticias.length === 0 ? (
        <p className="text-on-surface-variant">Aún no hay noticias publicadas.</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {noticias.map((noticia, indice) => (
            <Reveal key={noticia.slug} retraso={indice * 120} className="h-full">
              <Link
                href={`/noticias/${noticia.slug}`}
                className="tarjeta-interactiva group flex h-full flex-col overflow-hidden border border-outline-variant"
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={noticia.imagen_destacada}
                    alt={noticia.titulo}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 bg-surface-container-lowest p-6">
                  <span className="font-mono text-label-sm uppercase tracking-widest text-tertiary">
                    {formatFecha(noticia.fecha)}
                  </span>
                  <h2 className="text-lg font-bold text-on-surface">{noticia.titulo}</h2>
                  <p className="line-clamp-3 text-sm text-on-surface-variant">{noticia.extracto}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}
