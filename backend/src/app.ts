process.env.TZ = process.env.TZ || 'America/Caracas'
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { sequelize } from './models'
import routes from './routes'
import { errorHandler, notFound } from './middlewares/error.middleware'

const app = express()
const PORT = process.env.PORT || 3000

// ── Middlewares globales ──────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── Rutas API ─────────────────────────────────────────────
app.use('/api', routes)

// ── Health check ──────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── 404 y Error handler ───────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start server ──────────────────────────────────────────
async function main() {
  try {
    await sequelize.authenticate()
    console.log('✅ Conexión a la base de datos establecida')

    // En desarrollo podés usar sync({ alter: true }) para ajustar tablas
    // En producción usar solo migraciones
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true })
      console.log('✅ Modelos sincronizados')
    }

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
      console.log(`📋 Ambiente: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err)
    process.exit(1)
  }
}

main()

export default app
