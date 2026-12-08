import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Snapshot } from '../types'

const PANE = 'usage-limits'
const TITLE = 'Limity'
const snapshot = atom({ plugin: 'usage-limits', key: 'snapshot' } as const, { limits: [] } as Snapshot, {
  shape: 'snapshot-1',
})

const NAMES: Record<string, string> = {
  five_hour: 'Okno 5 h',
  seven_day: 'Tydzień (7 dni)',
  seven_day_opus: 'Tydzień – Opus',
  spend_limit: 'Limit wydatków',
}

function label(kind: string): string {
  return NAMES[kind] ?? kind.replace(/_/g, ' ')
}

function color(p: number): string {
  if (p >= 90) return 'error'
  if (p >= 70) return 'warning'
  return 'success'
}

function resetText(iso: string | undefined, now: number): string {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!Number.isFinite(ms)) return ''
  if (ms <= 0) return 'reset: teraz'
  const min = Math.round(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  if (d > 0) return `reset za ${d} d ${h} h`
  if (h > 0) return `reset za ${h} h ${m} min`
  return `reset za ${m} min`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'limity', description: 'Pokaż okno z limitami wykorzystania' })
    try {
      const u = await $.session.usage()
      const now = await $.clock.now()
      await update($, snapshot, () => ({
        limits: u.rateLimits.map(r => ({ kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt })),
        contextPercent: u.context.percent,
        costUsd: u.cost?.usd,
        updatedAt: now,
      }))
    } catch {
      // no reading yet; the first measure fills it
    }
    void $.ui.open({ id: PANE, title: TITLE })
    // Odśwież odliczanie do resetu co minutę.
    $.clock.every(60_000, async () => {
      await update($, snapshot, s => ({ ...s }))
    })
    return next(e)
  })

  on('command.run', { command: 'limity' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Okno „Limity” otwarte.' }
  })

  on('session.measure', async ($, e, next) => {
    const now = await $.clock.now()
    await update($, snapshot, () => ({
      limits: e.rateLimits.map(r => ({ kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt })),
      contextPercent: e.context.percent,
      costUsd: e.cost?.usd,
      updatedAt: now,
    }))
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const s = await read($, snapshot)
    const now = await $.clock.now()

    const bar = (p: number) => (
      <Box width="100%" height={1} backgroundColor="inactive">
        <Box width={`${Math.max(0, Math.min(100, p))}%`} height={1} backgroundColor={color(p)} />
      </Box>
    )

    return (
      <Box flexDirection="column" gap={1} padding={1}>
        {s.limits.length === 0 && (
          <Text dimColor>Brak odczytu limitów – pojawi się po pierwszej odpowiedzi (tylko na planie subskrypcyjnym).</Text>
        )}
        {s.limits.map(l => (
          <Box key={l.kind} flexDirection="column">
            <Box flexDirection="row" justifyContent="space-between">
              <Text bold>{label(l.kind)}</Text>
              <Text color={color(l.percentUsed)}>{l.percentUsed}%</Text>
            </Box>
            {bar(l.percentUsed)}
            <Text dimColor>{resetText(l.resetsAt, now)}</Text>
          </Box>
        ))}
        {s.contextPercent !== undefined && (
          <Box flexDirection="column">
            <Box flexDirection="row" justifyContent="space-between">
              <Text bold>Kontekst rozmowy</Text>
              <Text>{s.contextPercent}%</Text>
            </Box>
            {bar(s.contextPercent)}
          </Box>
        )}
        {s.costUsd !== undefined && s.costUsd > 0 && (
          <Text dimColor>Szacowany koszt sesji: ${s.costUsd.toFixed(2)} (szacunek)</Text>
        )}
      </Box>
    )
  })
}
