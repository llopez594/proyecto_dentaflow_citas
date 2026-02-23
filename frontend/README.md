## 🛠 Correr localmente

### Requisitos
- Node.js 18+
- Backend corriendo en `http://localhost:3000`

### Instalación

```bash
# Clonar el repositorio
git clone <url-del-repo>
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Iniciar servidor de desarrollo
npm run dev
```

La app estará en: http://localhost:5173

---

## ⚙️ Variables de entorno

```env
VITE_API_URL=http://localhost:3000
```

En producción (Vercel), configura esta variable en el dashboard de Vercel apuntando a tu backend desplegado.

---

## 🌐 Rutas de la aplicación

| Ruta               | Descripción                     |
| ------------------ | ------------------------------- |
| `/`                | Landing page pública            |
| `/turno`           | Formulario de reserva de turno  |
| `/estado`          | Consulta de estado de turno     |
| `/admin/login`     | Login del personal              |
| `/admin/dashboard` | Panel principal con métricas    |
| `/admin/turnos`    | Gestión completa de turnos      |
| `/admin/cola`      | Cola de atención en tiempo real |

---

## 🔌 API esperada del backend

El frontend espera las siguientes rutas en el backend:

```
POST   /api/auth/login
GET    /api/appointments?date=&status=&search=
POST   /api/appointments
GET    /api/appointments/:id/status
PATCH  /api/appointments/:id/status   { status: string }
PATCH  /api/appointments/:id/checkin
DELETE /api/appointments/:id
GET    /api/appointments/metrics      (opcional)
```

### Estados de turno

```
scheduled  → checked_in, no_show, cancelled
checked_in → in_service, no_show, cancelled
in_service → completed
completed  → (fin)
no_show    → (fin)
cancelled  → (fin)
```

---

## 🚀 Deploy (Vercel)

1. Importar el repositorio en Vercel
2. Configurar la variable de entorno `VITE_API_URL` con la URL del backend
3. Build command: `npm run build`
4. Output directory: `dist`

---


## 🔑 Credenciales de acceso (desarrollo)

| Rol   | Email               | Contraseña |
| ----- | ------------------- | ---------- |
| Admin | admin@dentaflow.com | admin123   |

