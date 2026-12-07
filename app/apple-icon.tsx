import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// iOS home-screen icon, rendered from the same SVG as the favicon so the two never drift apart.
export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), 'app', 'icon.svg'), 'utf8')
  const source = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>, next/image is not available here */}
        <img src={source} width={156} height={156} alt="" />
      </div>
    ),
    size,
  )
}
