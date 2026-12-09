/* JSON Server backend with business validation middleware. */
const path = require('path')
const jsonServer = require('json-server')

// Hosting platforms (Render) provide PORT; API_PORT / 3001 are for local use.
const PORT = process.env.PORT || process.env.API_PORT || 3001
const IS_PROD = process.env.NODE_ENV === 'production'
const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const db = router.db

server.use(jsonServer.defaults({ logger: !IS_PROD, static: path.join(__dirname, 'public-none') }))
server.use(jsonServer.bodyParser)

server.get('/health', (req, res) => res.json({ ok: true }))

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

server.use((req, res, next) => {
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
      (i) =>
        String(i.id) !== String(id ?? '') &&
        fields.every((f) => norm(i[f]) === norm(candidate[f])),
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

/** Development helper: reload data from db.seed.json (used by `npm run db:reset`). */
server.post('/__reset', (req, res) => {
  // Disabled in production unless explicitly allowed, so the public API cannot be wiped.
  if (IS_PROD && process.env.ALLOW_RESET !== 'true') return res.status(403).json({ message: 'Reset is disabled.' })
  const fs = require('fs')
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'db.seed.json'), 'utf8'))
  db.setState(seed).write()
  res.json({ ok: true })
})

server.use(router)
server.listen(PORT, () => console.log(`JSON Server running at http://localhost:${PORT}`))
