import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from './api'
import Renderer from './invitation/Renderer'
import type { PublicInvitation } from './types'

export default function PublicInvite() {
  const { slug } = useParams()
  const [data, setData] = useState<PublicInvitation | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    api<PublicInvitation>('GET', `/public/invitations/${slug}`)
      .then(setData)
      .catch(() => setMissing(true))
  }, [slug])

  if (missing) return <p className="p-8 text-center text-stone-600">This invitation is not available.</p>
  if (!data) return <p className="p-8 text-center text-stone-600">Loading…</p>

  return (
    <div style={{ background: data.theme.background, color: data.theme.text }}>
      <Renderer
        theme={data.theme}
        sections={data.sections}
        events={data.events}
        weddingName={data.wedding.name}
        locale={data.wedding.locale}
        timezone={data.wedding.timezone}
      />
    </div>
  )
}
