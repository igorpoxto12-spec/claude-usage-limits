export type Limit = { kind: string; percentUsed: number; resetsAt?: string }
export type Snapshot = {
  limits: Limit[]
  contextPercent?: number
  costUsd?: number
  updatedAt?: number
}

declare module 'claude-code' {
  interface PluginState {
    'usage-limits': { snapshot: Shaped<Snapshot> }
  }
}
