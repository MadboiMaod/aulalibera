import { handleReports } from '../server/reports.js'
import { upstashFromEnv } from '../server/upstash.js'

const store = upstashFromEnv(process.env)
const salt = process.env.REPORTS_SALT

function handle(req: Request) {
  if (!store || !salt) return Response.json({ error: 'not_configured' }, { status: 503 })
  return handleReports(req, { store, salt })
}

export const GET = handle
export const POST = handle
