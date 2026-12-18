import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

function usersApiPlugin() {
  const usersFile = path.resolve(__dirname, 'data/users.json')
  const uploadsDir = path.resolve(__dirname, 'public/uploads')

  return {
    name: 'users-api',
    configureServer(server) {
      server.middlewares.use('/api/upload-avatar', (req, res) => {
        if (req.method === 'POST') {
          let body = ''
          req.on('data', chunk => { body += chunk })
          req.on('end', () => {
            try {
              const { dataUrl, userId } = JSON.parse(body)
              const matches = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/)
              if (!matches) {
                res.statusCode = 400
                res.end(JSON.stringify({ error: 'Invalid image data' }))
                return
              }
              const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1]
              const buffer = Buffer.from(matches[2], 'base64')
              const filename = `${userId}-${Date.now()}.${ext}`
              const filepath = path.join(uploadsDir, filename)
              if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
              fs.writeFileSync(filepath, buffer)
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ url: `/uploads/${filename}` }))
            } catch {
              res.statusCode = 500
              res.end(JSON.stringify({ error: 'Upload failed' }))
            }
          })
          return
        }
        res.statusCode = 405
        res.end()
      })

      server.middlewares.use('/api/users', (req, res) => {
        if (req.method === 'GET') {
          const data = fs.readFileSync(usersFile, 'utf-8')
          res.setHeader('Content-Type', 'application/json')
          res.end(data)
          return
        }

        if (req.method === 'PUT') {
          let body = ''
          req.on('data', chunk => { body += chunk })
          req.on('end', () => {
            fs.writeFileSync(usersFile, JSON.stringify(JSON.parse(body), null, 2))
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true }))
          })
          return
        }

        res.statusCode = 405
        res.end()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), usersApiPlugin()],
})
