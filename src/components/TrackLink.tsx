'use client'

import type { AnchorHTMLAttributes } from 'react'
import { trackEvent } from '@/lib/analytics'

interface TrackLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName: string
  eventParams?: Record<string, string | number | boolean | undefined>
}

export function TrackLink({ eventName, eventParams, onClick, ...props }: TrackLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackEvent(eventName, eventParams)
        onClick?.(event)
      }}
    />
  )
}
