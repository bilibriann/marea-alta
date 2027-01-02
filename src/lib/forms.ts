import { CONTACT_EMAIL } from '@/config'

export interface FormResult {
  ok: boolean
  error?: string
}

export const LIMITES = {
  nombre: 100,
  empresa: 120,
  telefono: 30,
  region: 100,
  email: 254,
  mensaje: 3000,
} as const

export const CAMPO_TRAMPA = 'sitio_web'

const ESPERA_ENTRE_ENVIOS = 30
let ultimoEnvio = 0

interface EnvioBase {
  trampa?: string
}

async function postForm(
  campos: Record<string, string | string[]>,
  asunto: string,
  trampa?: string
): Promise<FormResult> {
  if (trampa) return { ok: true }

  const espera = ESPERA_ENTRE_ENVIOS - Math.floor((Date.now() - ultimoEnvio) / 1000)
  if (espera > 0) {
    return { ok: false, error: `Ya recibimos tu mensaje. Espera ${espera} s para enviar otro.` }
  }

  const endpoint = process.env.NEXT_PUBLIC_FORMS_ENDPOINT
  if (!endpoint) {
    return { ok: false, error: 'El formulario aún no está configurado.' }
  }

  const body = new FormData()
  const web3formsAccessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
  if (web3formsAccessKey) {
    body.append('access_key', web3formsAccessKey)
  }
  body.append('to', CONTACT_EMAIL)
  body.append('subject', asunto)

  for (const [clave, valor] of Object.entries(campos)) {
    if (Array.isArray(valor)) {
      for (const item of valor) body.append(clave, item)
    } else if (valor) {
      body.append(clave, valor)
    }
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      return { ok: false, error: 'No se pudo enviar el mensaje. Intenta nuevamente.' }
    }
    ultimoEnvio = Date.now()
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'No se pudo enviar el mensaje. Revisa tu conexión e intenta nuevamente.',
    }
  }
}

function recortar(valor: string, limite: number): string {
  return valor.trim().slice(0, limite)
}

export interface ContactFormData extends EnvioBase {
  nombre: string
  empresa?: string
  telefono?: string
  email: string
  mensaje: string
}

export async function sendContactForm(data: ContactFormData): Promise<FormResult> {
  const nombre = recortar(data.nombre, LIMITES.nombre)
  const email = recortar(data.email, LIMITES.email)
  return postForm(
    {
      nombre,
      ...(data.empresa ? { empresa: recortar(data.empresa, LIMITES.empresa) } : {}),
      ...(data.telefono ? { telefono: recortar(data.telefono, LIMITES.telefono) } : {}),
      email,
      replyto: email,
      mensaje: recortar(data.mensaje, LIMITES.mensaje),
    },
    `Contacto web — ${nombre}`,
    data.trampa
  )
}

export async function subscribeNewsletter(email: string): Promise<FormResult> {
  const recortado = recortar(email, LIMITES.email)
  return postForm({ email: recortado, replyto: recortado }, 'Nueva suscripción al newsletter')
}

export interface CotizacionFormData extends EnvioBase {
  nombre: string
  apellido: string
  empresa?: string
  telefono?: string
  region?: string
  email: string
  mensaje: string
  producto: string
  productoUrl?: string
  cantidades: string[]
}

export async function sendCotizacionForm(data: CotizacionFormData): Promise<FormResult> {
  const email = recortar(data.email, LIMITES.email)
  return postForm(
    {
      nombre: recortar(data.nombre, LIMITES.nombre),
      apellido: recortar(data.apellido, LIMITES.nombre),
      ...(data.empresa ? { empresa: recortar(data.empresa, LIMITES.empresa) } : {}),
      ...(data.telefono ? { telefono: recortar(data.telefono, LIMITES.telefono) } : {}),
      ...(data.region ? { region: recortar(data.region, LIMITES.region) } : {}),
      email,
      replyto: email,
      mensaje: recortar(data.mensaje, LIMITES.mensaje),
      producto: data.producto,
      ...(data.productoUrl ? { producto_url: data.productoUrl } : {}),
      cantidades: data.cantidades,
    },
    `Cotización — ${data.producto}`,
    data.trampa
  )
}
