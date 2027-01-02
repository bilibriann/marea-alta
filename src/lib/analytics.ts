export const GA_MEASUREMENT_ID = 'G-BNLZ37QG5Z'

type GtagParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (command: string, target: string, params?: GtagParams) => void
  }
}

/**
 * Envía un evento personalizado a GA4 si gtag está cargado en el navegador.
 * Falla en silencio si un bloqueador de anuncios impide cargar analytics.
 */
export function trackEvent(eventName: string, params?: GtagParams): void {
  if (typeof window === 'undefined') return
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params)
  }
}
