import type { MetadataRoute } from 'next'
import { siteConfig } from '@/config'
import { getAllServicios } from '@/lib/servicios'
import { getAllNoticias } from '@/lib/noticias'
import { getAllProductos } from '@/lib/productos'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [servicios, productos, noticias] = await Promise.all([
    getAllServicios(),
    getAllProductos(),
    getAllNoticias(),
  ])

  const buildDate = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteConfig.url, lastModified: buildDate, priority: 1, changeFrequency: 'monthly' },
    { url: `${siteConfig.url}/productos`, lastModified: buildDate, priority: 0.8, changeFrequency: 'monthly' },
    { url: `${siteConfig.url}/contacto`, lastModified: buildDate, priority: 0.7, changeFrequency: 'yearly' },
    { url: `${siteConfig.url}/noticias`, lastModified: buildDate, priority: 0.6, changeFrequency: 'weekly' },
  ]

  const servicioRoutes: MetadataRoute.Sitemap = servicios.map((s) => ({
    url: `${siteConfig.url}/${s.slug}`,
    lastModified: buildDate,
    priority: 0.8,
    changeFrequency: 'monthly' as const,
  }))

  const productoRoutes: MetadataRoute.Sitemap = productos.map((p) => ({
    url: `${siteConfig.url}/productos/${p.slug}`,
    lastModified: buildDate,
    priority: 0.7,
    changeFrequency: 'monthly' as const,
  }))

  const noticiaRoutes: MetadataRoute.Sitemap = noticias.map((n) => ({
    url: `${siteConfig.url}/noticias/${n.slug}`,
    lastModified: n.fecha,
    priority: 0.6,
    changeFrequency: 'yearly' as const,
  }))

  return [...staticRoutes, ...servicioRoutes, ...productoRoutes, ...noticiaRoutes]
}
