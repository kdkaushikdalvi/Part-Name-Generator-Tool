/*
 * JSON Server app with business validation middleware.
 * Shared by the local server (server/index.cjs) and the Vercel function (api/[...path].js).
 */
const fs = require('fs')
const path = require('path')
const jsonServer = require('json-server')

const SEED_PATH = path.join(__dirname, 'db.seed.json')

/**
 * Uniqueness rules per collection. Each entry is a list of field sets;
 * a record conflicts when every field in a set matches (case-insensitive).
 */
const UNIQUE = {
  parts: [['partCode']],
  materialTypes: [['name']],
  materialGroups: [['code']],
  materialSubGroups: [['code']],
  uoms: [['code']],
  users: [['username']],
  propertyConfigurations: [['materialTypeId', 'key']],
  propertyValues: [['propertyConfigurationId', 'value']],
}

const norm = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v)

const MUTATING = ['POST', 'PUT', 'PATCH', 'DELETE']

/**
 * @param {object} options
 * @param {string} [options.dbPath]    JSON file the data is read from and written to (local server)
 * @param {object} [options.data]      In-memory data instead of a file (Vercel function)
 * @param {(state: object) => Promise<void>} [options.onWrite]
 *                                     Called after a successful change, before the response is sent
 * @param {boolean} [options.production]
 * @param {string} [options.basePath]  URL prefix to strip (e.g. '/api' on Vercel)
 */
function createApp({ dbPath, data, onWrite, production = false, basePath = '' }) {
  const app = jsonServer.create()
  const router = jsonServer.router(data ?? dbPath)
  const db = router.db

  if (onWrite) {
    // json-server sends every response through router.render; persist first so the
    // change is stored before the client sees success.
    router.render = async (req, res) => {
      try {
        if (MUTATING.includes(req.method) && res.statusCode < 400) await onWrite(db.getState())
        res.jsonp(res.locals.data)
      } catch (e) {
        console.error('Persist failed:', e)
        res.status(500).json({ message: 'The change could not be saved. Please try again.' })
      }
    }
  }

  if (basePath) {
    app.use((req, res, next) => {
      if (req.url === basePath || req.url.startsWith(basePath + '/') || req.url.startsWith(basePath + '?')) {
        req.url = req.url.slice(basePath.length) || '/'
      }
      next()
    })
  }

  app.use(jsonServer.defaults({ logger: !production, static: path.join(__dirname, 'no-static') }))
  app.use(jsonServer.bodyParser)

  app.get('/health', (req, res) => res.json({ ok: true }))

  app.use((req, res, next) => {
    if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next()
    const [, collection, id] = req.path.split('/')
    const rules = UNIQUE[collection]
    if (!rules || !req.body || typeof req.body !== 'object') return next()

    const items = db.get(collection).value() || []
    const current = id ? items.find((i) => String(i.id) === String(id)) : null
    const candidate = { ...(current || {}), ...req.body }

    for (const fields of rules) {
      if (fields.some((f) => candidate[f] === undefined || candidate[f] === '')) continue
      const clash = items.find(
        (i) => String(i.id) !== String(id ?? '') && fields.every((f) => norm(i[f]) === norm(candidate[f])),
      )
      if (clash) {
        return res.status(409).json({
          message: `Duplicate value: ${fields.map((f) => `${f} "${candidate[f]}"`).join(', ')} already exists.`,
          field: fields[0],
        })
      }
    }
    next()
  })

  /** Reload data from db.seed.json (used by `npm run db:reset`). Disabled in production unless ALLOW_RESET=true. */
  app.post('/__reset', (req, res) => {
    if (production && process.env.ALLOW_RESET !== 'true') return res.status(403).json({ message: 'Reset is disabled.' })
    db.setState(JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'))).write()
    Promise.resolve(onWrite?.(db.getState()))
      .then(() => res.json({ ok: true }))
      .catch((e) => res.status(500).json({ message: e.message }))
  })

  app.use(router)
  return app
}

module.exports = { createApp, SEED_PATH }
