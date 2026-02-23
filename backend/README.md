## Instalación y setup

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus datos de BD y JWT

# 3. Crear la base de datos en Mysql
createdb dentaflow_db

# 4. Correr migraciones
npm run db:migrate

# 5. Cargar datos de prueba
npm run db:seed

# 6. Iniciar en desarrollo
npm run dev
```

---

## Variables de entorno

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=dentaflow_db
DB_USER=postgres
DB_PASSWORD=yourpassword

JWT_SECRET=tu_secreto_muy_largo_aqui
JWT_EXPIRES_IN=8h

FRONTEND_URL=http://localhost:5173
```

---

## Endpoints

### Auth
| Método | Ruta              | Auth | Descripción                |
| ------ | ----------------- | ---- | -------------------------- |
| POST   | `/api/auth/login` | No   | Login admin/staff          |
| GET    | `/api/auth/me`    | ✅    | Datos del usuario logueado |

### Appointments
| Método | Ruta                            | Auth | Descripción                  |
| ------ | ------------------------------- | ---- | ---------------------------- |
| POST   | `/api/appointments`             | No   | Reservar turno (paciente)    |
| GET    | `/api/appointments/:id/status`  | No   | Ver estado (paciente)        |
| PATCH  | `/api/appointments/:id/checkin` | No   | Confirmar llegada (paciente) |
| GET    | `/api/appointments`             | ✅    | Listar con filtros           |
| GET    | `/api/appointments/metrics`     | ✅    | Métricas del día             |
| GET    | `/api/appointments/:id`         | ✅    | Detalle completo             |
| PATCH  | `/api/appointments/:id/status`  | ✅    | Cambiar estado               |
| DELETE | `/api/appointments/:id`         | ✅    | Eliminar turno               |

### Filtros disponibles en `GET /api/appointments`
- `date` → `2024-03-15`
- `status` → `scheduled | checked_in | in_service | completed | no_show | cancelled`
- `search` → texto libre (busca en nombre, servicio, email)
- `limit` / `offset` → paginación

---

## Flujo de estados

```
scheduled → checked_in → in_service → completed
    ↓             ↓
  no_show      cancelled
```

Las transiciones inválidas retornan `400` con los estados permitidos.

---

## Credenciales de prueba (seeder)

| Rol   | Email                | Contraseña |
| ----- | -------------------- | ---------- |
| Admin | admin@dentaflow.com  | admin123   |
| Staff | martin@dentaflow.com | staff123   |

---

## Comandos de BD

```bash
npm run db:migrate        # Correr migraciones pendientes
npm run db:migrate:undo   # Revertir todas las migraciones
npm run db:seed           # Cargar datos de prueba
npm run db:seed:undo      # Limpiar datos del seeder
npm run db:reset          # Reset completo (undo + migrate + seed)
```
