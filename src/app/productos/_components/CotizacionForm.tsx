'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/Button'
import { trackEvent } from '@/lib/analytics'
import { CAMPO_TRAMPA, LIMITES, sendCotizacionForm } from '@/lib/forms'
import { CampoTrampa } from '@/components/CampoTrampa'

interface Props {
  producto: string
  productoUrl?: string
  cantidades: string[]
}

type Status = 'idle' | 'loading' | 'success' | 'error'

const inputClass =
  'w-full border border-outline-variant bg-surface-container-lowest px-4 py-3 text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none'

export function CotizacionForm({ producto, productoUrl, cantidades }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)

    setStatus('loading')
    setError(null)

    const result = await sendCotizacionForm({
      nombre: String(data.get('nombre') ?? ''),
      apellido: String(data.get('apellido') ?? ''),
      empresa: String(data.get('empresa') ?? ''),
      telefono: String(data.get('telefono') ?? ''),
      region: String(data.get('region') ?? ''),
      email: String(data.get('email') ?? ''),
      mensaje: String(data.get('mensaje') ?? ''),
      producto,
      productoUrl,
      cantidades: data.getAll('cantidades').map(String),
      trampa: String(data.get(CAMPO_TRAMPA) ?? ''),
    })

    if (result.ok) {
      trackEvent('generate_lead', { form_type: 'cotizacion_producto', product: producto })
      setStatus('success')
      form.reset()
    } else {
      setStatus('error')
      setError(result.error ?? 'No se pudo enviar la cotización.')
    }
  }

  if (status === 'success') {
    return (
      <div className="border border-tertiary bg-tertiary-container/10 p-8 text-center">
        <p className="font-semibold text-tertiary">
          ¡Listo! Recibimos tu solicitud de cotización. Te responderemos lo más pronto posible. Si no recibes respuesta en 24 horas, revisa tu carpeta de spam o contáctanos directamente a través de WhatsApp.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <CampoTrampa />
      <div>
        <label htmlFor="producto" className="mb-2 block text-sm font-medium text-on-surface">
          Producto
        </label>
        <input
          id="producto"
          name="producto"
          type="text"
          value={producto}
          readOnly
          className={`${inputClass} cursor-default bg-surface-container-low font-medium`}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className="mb-2 block text-sm font-medium text-on-surface">
            Nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            maxLength={LIMITES.nombre}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="apellido" className="mb-2 block text-sm font-medium text-on-surface">
            Apellido
          </label>
          <input
            id="apellido"
            name="apellido"
            type="text"
            required
            maxLength={LIMITES.nombre}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="empresa" className="mb-2 block text-sm font-medium text-on-surface">
            Empresa <span className="font-normal text-on-surface-variant">(opcional)</span>
          </label>
          <input
            id="empresa"
            name="empresa"
            type="text"
            autoComplete="organization"
            maxLength={LIMITES.empresa}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="telefono" className="mb-2 block text-sm font-medium text-on-surface">
            Teléfono / WhatsApp <span className="font-normal text-on-surface-variant">(opcional)</span>
          </label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            autoComplete="tel"
            placeholder="+56 9 ..."
            maxLength={LIMITES.telefono}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-on-surface">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={LIMITES.email}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="region" className="mb-2 block text-sm font-medium text-on-surface">
            Región / Ciudad <span className="font-normal text-on-surface-variant">(opcional)</span>
          </label>
          <input
            id="region"
            name="region"
            type="text"
            placeholder="Ej: Santiago, Puerto Montt"
            maxLength={LIMITES.region}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="mensaje" className="mb-2 block text-sm font-medium text-on-surface">
          Mensaje (formato, volumen estimado y uso)
        </label>
        <textarea
          id="mensaje"
          name="mensaje"
          rows={4}
          required
          maxLength={LIMITES.mensaje}
          className={inputClass}
        />
      </div>

      {cantidades.length > 0 && (
        <div>
          <span className="mb-3 block text-sm font-medium text-on-surface">
            Cantidades de interés
          </span>
          <div className="flex flex-wrap gap-3">
            {cantidades.map((cantidad) => (
              <label
                key={cantidad}
                className="flex items-center gap-2 border border-outline-variant bg-surface-container-low px-4 py-2 text-sm text-on-surface-variant transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-container/20 has-[:checked]:text-on-surface"
              >
                <input
                  type="checkbox"
                  name="cantidades"
                  value={cantidad}
                  className="accent-primary"
                />
                {cantidad}
              </label>
            ))}
          </div>
        </div>
      )}

      {status === 'error' && <p className="text-sm text-error">{error}</p>}

      <Button
        type="submit"
        disabled={status === 'loading'}
        className="disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? 'Enviando…' : 'Solicitar Cotización'}
      </Button>
    </form>
  )
}
