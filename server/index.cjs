/* Local JSON Server (npm run server). */
const path = require('path')
const { createApp } = require('./app.cjs')

const PORT = process.env.PORT || process.env.API_PORT || 3001
const app = createApp({
  dbPath: path.join(__dirname, 'db.json'),
  production: process.env.NODE_ENV === 'production',
})
app.listen(PORT, () => console.log(`JSON Server running at http://localhost:${PORT}`))
