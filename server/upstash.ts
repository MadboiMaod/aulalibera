import { Redis } from '@upstash/redis'
import type { RawReport } from '../src/lib/aggregate.js'
import type { Store } from './store.js'

const REPORTS_KEY = 'reports'
/** Hard cap on stored reports, whatever happens to the rate limits. */
const MAX_REPORTS = 5000

export class UpstashStore implements Store {
  private readonly redis: Redis

  constructor(redis: Redis) {
    this.redis = redis
  }

  async recent(since: number) {
    return this.redis.zrange<RawReport[]>(REPORTS_KEY, `(${since}`, '+inf', { byScore: true })
  }

  async add(report: RawReport, keepSince: number) {
    await this.redis
      .pipeline()
      .zadd(REPORTS_KEY, { score: report.at, member: report })
      .zremrangebyscore(REPORTS_KEY, 0, keepSince)
      .zremrangebyrank(REPORTS_KEY, 0, -MAX_REPORTS - 1)
      .exec()
  }

  async claim(key: string, ttlSec: number) {
    return (await this.redis.set(key, 1, { nx: true, ex: ttlSec })) === 'OK'
  }

  async hit(key: string, ttlSec: number) {
    // one round trip, and the TTL is set even if the function dies right after
    const [count] = await this.redis.pipeline().incr(key).expire(key, ttlSec, 'NX').exec<[number, number]>()
    return count
  }
}

/** Upstash credentials, under the names used by Upstash or by the Vercel Marketplace. */
export function upstashFromEnv(env: Record<string, string | undefined>): UpstashStore | null {
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN
  return url && token ? new UpstashStore(new Redis({ url, token })) : null
}
