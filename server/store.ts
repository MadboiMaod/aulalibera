import type { RawReport } from '../src/lib/aggregate.js'

/** The few storage operations the reports API needs, so it can run on Redis or in memory. */
export interface Store {
  /** Reports newer than `since`. */
  recent(since: number): Promise<RawReport[]>
  /** Stores a report and drops everything older than `keepSince`. */
  add(report: RawReport, keepSince: number): Promise<void>
  /** Takes `key` for `ttlSec` seconds; false if it is already taken. */
  claim(key: string, ttlSec: number): Promise<boolean>
  /** Increments a counter that expires `ttlSec` seconds after its first hit. */
  hit(key: string, ttlSec: number): Promise<number>
}

/** In-memory store for local development and tests. */
export class MemoryStore implements Store {
  private reports: RawReport[] = []
  private keys = new Map<string, { value: number; expires: number }>()
  private readonly clock: () => number

  constructor(clock: () => number = Date.now) {
    this.clock = clock
  }

  async recent(since: number) {
    return this.reports.filter((r) => r.at > since)
  }

  async add(report: RawReport, keepSince: number) {
    this.reports = [...this.reports.filter((r) => r.at > keepSince), report]
  }

  async claim(key: string, ttlSec: number) {
    if (this.live(key)) return false
    this.keys.set(key, { value: 1, expires: this.clock() + ttlSec * 1000 })
    return true
  }

  async hit(key: string, ttlSec: number) {
    const entry = this.live(key) ?? { value: 0, expires: this.clock() + ttlSec * 1000 }
    entry.value += 1
    this.keys.set(key, entry)
    return entry.value
  }

  private live(key: string) {
    const entry = this.keys.get(key)
    return entry && entry.expires > this.clock() ? entry : undefined
  }
}
