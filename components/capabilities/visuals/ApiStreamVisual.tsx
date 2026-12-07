// Illustrative traffic only: routes and statuses show the kind of API work, not real measurements.
const LOG_LINES = [
  { method: 'POST',   path: '/api/auth/token',      status: 200 },
  { method: 'GET',    path: '/api/projects?page=2', status: 200 },
  { method: 'PATCH',  path: '/api/orders/1042',     status: 204 },
  { method: 'GET',    path: '/api/openapi.json',    status: 200 },
  { method: 'POST',   path: '/api/webhooks/stripe', status: 202 },
  { method: 'GET',    path: '/api/admin/users',     status: 403 },
  { method: 'DELETE', path: '/api/sessions/me',     status: 204 },
  { method: 'POST',   path: '/api/inventory/sync',  status: 201 },
] as const

const METHOD_COLOR: Record<string, string> = {
  GET: 'var(--accent-2-bright)',
  POST: 'var(--accent)',
  PATCH: '#ff8cc8',
  DELETE: '#ff6b8a',
}

function statusColor(status: number) {
  return status >= 400 ? '#ff6b8a' : 'var(--ink)'
}

/** Request → response log lines streaming upward, on a loop. */
export default function ApiStreamVisual() {
  // Rendered twice so the -50% translate loops seamlessly.
  const lines = [...LOG_LINES, ...LOG_LINES]

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden px-4 font-mono text-[11px] leading-[2]" style={{ maskImage: 'linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)' }}>
      <div className="log-scroll">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-3 whitespace-nowrap">
            <span className="w-12 shrink-0 font-semibold" style={{ color: METHOD_COLOR[line.method] }}>{line.method}</span>
            <span className="text-ink-mute truncate">{line.path}</span>
            <span className="ml-auto shrink-0 text-ink-mute">→</span>
            <span className="shrink-0 tabular-nums" style={{ color: statusColor(line.status) }}>{line.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
