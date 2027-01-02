import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllProductos, getProducto } from '@/lib/productos'
import { assetPath } from '@/lib/assetPath'
import { siteConfig } from '@/config'
import { ArrowRightIcon, DownloadIcon, VerifiedIcon } from '@/components/icons'
import { ImagenAmpliable } from '@/components/ImagenAmpliable'
import { TrackLink } from '@/components/TrackLink'
import { CotizacionForm } from '../_components/CotizacionForm'

export const dynamicParams = false

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${parsed.pathname}`
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
      if (parsed.pathname.startsWith('/embed/')) return url
    }
    return null
  } catch {
    return null
  }
}

export async function generateStaticParams() {
  const productos = await getAllProductos()
  return productos.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const producto = await getProducto(slug)
  if (!producto) return {}

  const title = producto.meta_titulo ? { absolute: producto.meta_titulo } : producto.nombre
  const description = producto.meta_descripcion ?? producto.subtitulo ?? producto.nombre
  const ogImage = producto.galeria[0]

  return {
    title,
    description,
    alternates: { canonical: `/productos/${slug}` },
    openGraph: {
      title: producto.meta_titulo ?? `${producto.nombre} | ${siteConfig.name}`,
      description,
      url: `/productos/${slug}`,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  }
}

export default async function ProductoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const producto = await getProducto(slug)
  if (!producto) notFound()

  const videoEmbedUrl = producto.video_youtube ? getYoutubeEmbedUrl(producto.video_youtube) : null
  const telefono = siteConfig.contacto.telefono.replace(/\D/g, '')
  const whatsappMensaje = encodeURIComponent(
    `Hola Marea Alta, quiero cotizar ${producto.nombre} (${siteConfig.url}/productos/${producto.slug}).`
  )
  const whatsappUrl = `https://wa.me/${telefono}?text=${whatsappMensaje}`

  const jsonLdProducto = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: producto.nombre,
        description: producto.meta_descripcion ?? producto.subtitulo ?? producto.nombre,
        url: `${siteConfig.url}/productos/${producto.slug}`,
        brand: { '@type': 'Brand', name: 'Marea Alta Chile SpA' },
        manufacturer: { '@id': `${siteConfig.url}/#organization` },
        ...(producto.galeria.length > 0
          ? { image: producto.galeria.map((img) => `${siteConfig.url}${img}`) }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'Productos', item: `${siteConfig.url}/productos` },
          {
            '@type': 'ListItem',
            position: 3,
            name: producto.nombre,
            item: `${siteConfig.url}/productos/${producto.slug}`,
          },
        ],
      },
    ],
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 md:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProducto) }}
      />
      <Link
        href="/productos"
        className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowRightIcon className="h-4 w-4 rotate-180" />
        Volver a Productos
      </Link>

      <span className="mb-2 block font-mono text-label-sm font-bold uppercase tracking-widest text-tertiary">
        Producto
      </span>
      <h1 className="text-headline-lg-mobile text-primary md:text-headline-xl">
        {producto.nombre}
      </h1>
      {producto.subtitulo && (
        <p className="mt-2 text-lg text-on-surface-variant">{producto.subtitulo}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <TrackLink
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          eventName="click_whatsapp"
          eventParams={{ location: 'product_page', product: producto.slug }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-primary/90"
        >
          Cotizar por WhatsApp
          <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
        </TrackLink>
        {producto.fichas.map((ficha) => (
          <TrackLink
            key={ficha.archivo}
            href={assetPath(ficha.archivo)}
            download
            eventName="download_ficha_pdf"
            eventParams={{ product: producto.slug, file: ficha.archivo }}
            className="inline-flex items-center gap-2 rounded-md border border-primary px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-on-primary"
          >
            <DownloadIcon className="h-5 w-5" aria-hidden="true" />
            {ficha.etiqueta ? `Ficha ${ficha.etiqueta} (PDF)` : 'Descargar ficha comercial (PDF)'}
          </TrackLink>
        ))}
      </div>

      {producto.nota_adicional && (
        <div className="mt-8 flex items-start gap-3 rounded-md border border-primary/20 bg-brand-azul-profundo/50 p-4 text-sm leading-relaxed text-on-surface-variant">
          <VerifiedIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p>{producto.nota_adicional}</p>
        </div>
      )}

      {producto.galeria.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {producto.galeria.map((imagen, indice) => (
            <div key={imagen} className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <ImagenAmpliable
                src={imagen}
                alt={`${producto.nombre} — vista ${indice + 1}`}
                sizes="(min-width: 896px) 400px, (min-width: 640px) 50vw, 100vw"
                cubrir
              />
            </div>
          ))}
        </div>
      )}

      {producto.grupos_opciones.length > 0 && (
        <div className="mt-16 space-y-10">
          {producto.grupos_opciones.map((grupo) => (
            <div key={grupo.titulo_grupo}>
              <p className="mb-4 text-xl font-bold text-on-surface">{grupo.titulo_grupo}</p>
              <div className="flex flex-wrap gap-3">
                {grupo.opciones.map((opcion) => (
                  <span
                    key={opcion}
                    className="border border-outline-variant bg-surface-container-low px-4 py-2 text-sm text-on-surface-variant"
                  >
                    {opcion}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-24">
        <span className="mb-2 block font-mono text-label-sm font-bold uppercase tracking-widest text-tertiary">
          Cotización
        </span>
        <h2 className="mb-3 text-headline-lg-mobile text-primary md:text-headline-xl">
          Solicita tu Cotización
        </h2>
        <p className="mb-8 text-sm text-on-surface-variant">
          Respuesta comercial en menos de 24 horas hábiles (Lun–Vie, 9:00–18:00).
        </p>
        <CotizacionForm
          producto={producto.nombre}
          productoUrl={`${siteConfig.url}/productos/${producto.slug}`}
          cantidades={producto.opciones_cantidad}
        />
      </div>

      {videoEmbedUrl && (
        <div className="relative mt-16 aspect-video overflow-hidden border border-outline-variant">
          <iframe
            src={videoEmbedUrl}
            title={`Video de ${producto.nombre}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        </div>
      )}
    </div>
  )
}
