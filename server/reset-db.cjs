/* Restores server/db.json from the seed file, and reloads a running JSON Server. */
const fs = require('fs')
const path = require('path')
const http = require('http')

fs.copyFileSync(path.join(__dirname, 'db.seed.json'), path.join(__dirname, 'db.json'))
console.log('db.json restored from db.seed.json')

const req = http.request({ host: 'localhost', port: process.env.API_PORT || 3001, path: '/__reset', method: 'POST' }, (res) => {
  console.log(res.statusCode === 200 ? 'Running API server reloaded.' : `API server answered ${res.statusCode}.`)
})
req.on('error', () => console.log('API server not running; the seed will load on next start.'))
req.end()
