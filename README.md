# 🦷 DentaFlow — Sistema de Gestión de Turnos Odontológicos

> Proyecto académico desarrollado para la materia **Desarrollo Web** (Electiva Básica)  
> Universidad Nacional Experimental de Guayana (UNEG) — 2025-2

---

## 📋 Descripción del proyecto

**DentaFlow** es una aplicación web full stack que resuelve el problema de gestión manual de turnos en consultorios odontológicos. Actualmente muchos consultorios manejan sus citas por WhatsApp, llamadas o papel, lo que genera desorden en la sala de espera, falta de visibilidad del estado del turno y una mala experiencia para los pacientes.

DentaFlow permite:

- A los **pacientes**: reservar turnos online, confirmar su llegada al consultorio y consultar el estado de su atención en tiempo real, sin necesidad de registrarse.
- Al **personal del consultorio**: iniciar sesión en un panel administrativo, visualizar todos los turnos del día, gestionar la cola de atención y cambiar el estado de cada turno según el flujo real de atención.

---

## 🗂 Estructura del repositorio (Monorepo)

```
proyecto_dentaflow_citas/
├── frontend/        ← Aplicación React (Vite)
└── backend/         ← API REST Node.js + Express + TypeScript
```

---

## 🛠 Stack tecnológico

### Frontend
- **React 18** con **Vite**
- **React Router DOM v6** — navegación entre páginas
- **Axios** — llamadas HTTP a la API
- **react-hot-toast** — notificaciones
- **date-fns** — manejo de fechas
- CSS propio con variables (sin frameworks externos)

### Backend
- **Node.js** con **Express** en **TypeScript**
- **Sequelize ORM** — manejo de base de datos
- **MySQL** — motor de base de datos
- **JWT (jsonwebtoken)** — autenticación del panel admin
- **bcryptjs** — hash de contraseñas

### Deploy
- **Frontend**: Vercel
- **Backend**: Railway
- **Base de datos**: Railway MySQL

---

## 🚀 Instrucciones para correrlo localmente

### Requisitos previos
- Node.js 18 o superior
- MySQL corriendo localmente
- Git

---

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/proyecto_dentaflow_citas.git
cd proyecto_dentaflow_citas
```

---

### 2. Configurar y levantar el Backend

```bash
cd backend

# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env
```

Editá el archivo `.env` con tus datos locales (ver sección de variables de entorno).

```bash
# Crear la base de datos en MySQL
mysql -u root -p -e "CREATE DATABASE dentaflow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Correr las migraciones (crea las tablas)
npm run db:migrate

# Cargar datos de prueba
npm run db:seed

# Iniciar el servidor de desarrollo
npm run dev
```

El backend estará disponible en: `http://localhost:3000`

---

### 3. Configurar y levantar el Frontend

Abrí otra terminal:

```bash
cd frontend

# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env
```

Editá el `.env` con la URL del backend (ver sección de variables de entorno).

```bash
# Iniciar el servidor de desarrollo
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173`

---

## ⚙️ Variables de entorno

### Backend — `backend/.env`

```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de datos MySQL
DB_HOST=localhost
DB_PORT=3306
DB_NAME=dentaflow_db
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql

# JWT
JWT_SECRET=una_clave_secreta_larga_y_segura
JWT_EXPIRES_IN=8h

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:3000
```

---

## 🔑 Credenciales de acceso

El seeder carga automáticamente estos usuarios de prueba:

| Rol | Email | Contraseña | Acceso |
|-----|-------|------------|--------|
| Administrador | admin@dentaflow.com | admin123 | Panel completo |
| Staff | martin@dentaflow.com | staff123 | Panel completo |

> El panel administrativo se encuentra en la ruta `/admin/login`

---

## 🌐 Rutas de la aplicación

### Área pública (pacientes)
| Ruta | Descripción |
|------|-------------|
| `/` | Landing page con información del consultorio |
| `/turno` | Formulario para reservar un turno |
| `/estado` | Consultar el estado de un turno por código |

### Panel administrativo
| Ruta | Descripción |
|------|-------------|
| `/admin/login` | Inicio de sesión del personal |
| `/admin/dashboard` | Métricas y resumen del día |
| `/admin/turnos` | Gestión completa de turnos con filtros |
| `/admin/cola` | Cola de atención en tiempo real |

---

## 🔄 Flujo de estados de un turno

```
scheduled ──→ checked_in ──→ in_service ──→ completed
    │               │
    └──→ no_show    └──→ cancelled
    └──→ cancelled
```

| Estado | Descripción |
|--------|-------------|
| `scheduled` | Turno reservado, paciente aún no llegó |
| `checked_in` | Paciente llegó y está en sala de espera |
| `in_service` | Paciente está siendo atendido |
| `completed` | Atención finalizada |
| `no_show` | El paciente no se presentó |
| `cancelled` | Turno cancelado |

Las transiciones inválidas (por ejemplo ir de `completed` a `scheduled`) son rechazadas tanto en el frontend como en el backend.

---

## 🤖 Uso de IA

Durante el desarrollo del proyecto se utilizó **ChatGPT (versión 5.2)** como herramienta de apoyo en las siguientes áreas:

- **Brainstorming inicial**: se usó para definir la estructura de carpetas del proyecto y decidir qué endpoints eran necesarios para cubrir todos los flujos de la aplicación.
- **Lógica de estados**: se consultó para diseñar la tabla de transiciones válidas entre estados (`scheduled → checked_in → in_service → completed`) y asegurarse de que no existieran saltos inválidos ni estados huérfanos.
- **Resolución de errores**: se usó para diagnosticar errores de TypeScript relacionados con los tipos de Sequelize y con la configuración del ORM en Windows, particularmente el error de orden de carga de módulos con `ts-node-dev`.
- **Generación del README**: se usó para estructurar y redactar este archivo de documentación de forma clara y completa.
- **Revisión de código**: se pegaron fragmentos de controladores y modelos para obtener sugerencias de mejora en el manejo de errores y en las validaciones de entrada.

---

## 📦 Scripts disponibles

### Backend
```bash
npm run dev              # Servidor en modo desarrollo (ts-node-dev)
npm run build            # Compilar TypeScript a JavaScript
npm run start            # Ejecutar versión compilada
npm run db:migrate       # Correr migraciones pendientes
npm run db:migrate:undo  # Revertir todas las migraciones
npm run db:seed          # Cargar datos de prueba
npm run db:seed:undo     # Limpiar datos del seeder
npm run db:reset         # Reset completo de la base de datos
```

### Frontend
```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build para producción
npm run preview  # Vista previa del build
```

---

## 👨‍💻 Autor

**Luis López**  
Ingeniería en Informática — UNEG  
Materia: Desarrollo Web (Electiva Básica) — 2025-2
