import type { Instrumentation } from 'next'

/*
 * Serverfeil (sider, route handlers, server actions og proxy) til siden Feil
 * i adminbordet, med appens egen nøkkel. Hvorfor og hvordan:
 * docs/FEILSPORING.md i hauge-maskin-adminbord.
 *
 * Uten FEIL_NOKKEL (lokalt) gjør den ingenting. Den kaster aldri og venter
 * høyst tre sekunder: feilsporingen skal ikke selv gjøre en feil verre.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const nokkel = process.env.FEIL_NOKKEL
  if (!nokkel) return
  try {
    const feil = err instanceof Error ? err : new Error(String(err))
    const digest = typeof err === 'object' && err && 'digest' in err ? String(err.digest) : ''
    await fetch('https://hauge-maskin-adminbord.vercel.app/api/feil/server', {
      method: 'POST',
      headers: { Authorization: `Bearer ${nokkel}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        melding: feil.message || digest || 'Ukjent feil',
        kilde: `${context.routeType} ${context.routePath}`,
        stakk: feil.stack,
        sti: request.path,
      }),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    // Se over.
  }
}
