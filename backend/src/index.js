import dotenv from 'dotenv'
dotenv.config()

import { createServer } from 'node:http'
import { initDatabase } from './db/init.js'
import { app } from './app.js'
import { initSocket } from './socket.js'

try {
  await initDatabase()

  // eslint-disable-next-line no-undef
  const PORT = process.env.PORT

  const server = createServer(app)

  initSocket(server)

  server.listen(PORT, () => {
    console.info(`Express server running on http://localhost:${PORT}`)
    console.info('Socket.IO server initialized')
  })
} catch (err) {
  console.error('error connecting to database:', err)
}
