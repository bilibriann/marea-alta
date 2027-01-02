import type { Metadata } from 'next'
import { siteConfig } from '@/config'
import { getProductosContent, getAllProductos } from '@/lib/productos'
import { Reveal } from '@/components/Reveal'
import { TarjetaProducto } from '@/components/TarjetaProducto'

export const metadata: Metadata = {
  title: 'Catálogo de Embalaje Térmico y Cadena de Frío',
  description:
    'Gelpack Tres Osos, Freddo Box 37L, Sobre Térmico Freddo, Placa Térmica 1000g e HidroMax 60 fabricados en Chile por Marea Alta.',
  alternates: { canonical: '/productos' },
  openGraph: {
    title: `Catálogo de Productos | ${siteConfig.name}`,
    description:
      'Gelpack Tres Osos, Freddo Box 37L, Sobre Térmico Freddo, Placa Térmica 1000g e HidroMax 60 fabricados en Chile.',
    url: '/productos',
  },
}

export default async function ProductosPage() {
  const [contenido, productos] = await Promise.all([getProductosContent(), getAllProductos()])

  const jsonLdCatalogo = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: contenido.titulo,
        description: contenido.descripcion,
        url: `${siteConfig.url}/productos`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'Productos', item: `${siteConfig.url}/productos` },
        ],
      },
    ],
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 md:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdCatalogo) }}
      />
      <Reveal className="mb-16 max-w-2xl">
        <span className="mb-2 block font-mono text-label-sm font-bold uppercase tracking-widest text-tertiary">
          Catálogo
        </span>
        <h1 className="linea-decorativa text-headline-lg-mobile text-primary md:text-headline-xl">
          {contenido.titulo}
        </h1>
        <p className="mt-4 text-on-surface-variant">{contenido.descripcion}</p>
      </Reveal>

      {productos.length === 0 ? (
        <p className="text-on-surface-variant">Aún no hay productos publicados.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productos.map((producto, indice) => (
            <TarjetaProducto
              key={producto.slug}
              producto={producto}
              retraso={indice * 120}
              nivelTitulo="h2"
            />
          ))}
        </div>
      )}
    </div>
  )
}
