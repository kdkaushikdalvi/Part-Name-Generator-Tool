/*
 * Vercel serverless function serving the JSON Server API under /api/*.
 *
 * Vercel runs several short-lived copies of a function, so data cannot live in
 * memory or on disk. The whole database is one JSON document in Upstash Redis:
 * each request loads it, json-server handles the request, and any successful
 * change is saved back before the response is sent.
 *
 * On first use (empty Redis) the database is seeded from server/db.seed.json.
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { Redis } from '@upstash/redis'

const require = createRequire(import.meta.url)
const { createApp, SEED_PATH } = require('../server/app.cjs')

const DB_KEY = process.env.DB_KEY || 'part-name-generator:db'

// The Vercel Upstash integration provides KV_REST_API_*; plain Upstash uses UPSTASH_REDIS_REST_*.
const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
})

async function loadData() {
  const data = await redis.get(DB_KEY)
  if (data && typeof data === 'object') return data
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'))
  await redis.set(DB_KEY, seed)
  return seed
}

export default async function handler(req, res) {
  try {
    const data = await loadData()
    const app = createApp({
      data,
      production: true,
      basePath: '/api',
      onWrite: (state) => redis.set(DB_KEY, state),
    })
    return app(req, res)
  } catch (e) {
    console.error('API error:', e)
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ message: 'The data store is unavailable. Please try again shortly.' }))
  }
}
