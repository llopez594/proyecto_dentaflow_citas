process.env.TZ = process.env.TZ || 'America/Caracas'
import 'dotenv/config'
import express, { Request, Response } from "express";
import cors, { CorsOptions } from "cors";
import morgan from "morgan";
import { sequelize } from './models'
import routes from './routes'
import { errorHandler, notFound } from './middlewares/error.middleware'

const app = express()
const PORT = process.env.PORT || 4000

// ── Middlewares globales ──────────────────────────────────
/* app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})) */
const parseCorsOrigins = (value?: string): string[] => {
  if (!value) return [];
  return value
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
};

const allowedOrigins = parseCorsOrigins(process.env.FRONTEND_URL);
const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (!origin) return callback(null, true); // Permitir requests sin origin (Postman, curl, health checks) 
    const isLocalhost = // Permitir localhost en dev  
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:");
    const isAllowed = allowedOrigins.includes(origin); // Permitir dominios configurados
    if (isLocalhost || isAllowed) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

app.use(morgan("dev"));
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── Rutas API ─────────────────────────────────────────────
app.use('/api', routes)

// ── Health check ──────────────────────────────────────────
app.get("/", (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
});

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
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`)
      console.log(`📋 Ambiente: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err)
    process.exit(1)
  }
}

main()

export default app
