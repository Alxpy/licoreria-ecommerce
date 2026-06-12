# Guía de Despliegue con Docker: Licorería Premium

Esta guía detalla cómo compilar, configurar y desplegar de forma independiente o conjunta la plataforma **Licorería Premium**.

---

## 🏗️ Configuración del Entorno de Docker

Hemos separado los entornos en Docker para que el **Frontend** y el **Backend** puedan compilarse y desplegarse de manera 100% independiente.

### Estructura de Archivos Creados
- `/backend/Dockerfile`: Imagen multi-stage para Node.js, compilación de TypeScript y base de datos SQLite persistente.
- `/backend/.dockerignore`: Excluye carpetas locales como `node_modules` para acelerar el build.
- `/frontend/Dockerfile`: Imagen multi-stage que compila Angular y genera la imagen final con Nginx.
- `/frontend/nginx/default.conf.template`: Plantilla de configuración de Nginx con soporte para proxies dinámicos con `envsubst`.
- `/frontend/.dockerignore`: Excluye caches y dependencias de Angular en el build context.
- `/docker-compose.yml`: Orquestador local para desarrollo y pruebas locales rápidas.

---

## ⚙️ Variables de Entorno

### Backend (`/backend`)
- `PORT`: Puerto de escucha del servidor Express (por defecto `3000`).
- `DATABASE_URL`: Ruta del archivo de base de datos SQLite. Para entornos Docker con volumen, se debe usar `file:/data/dev.db`.
- `JWT_SECRET`: Llave secreta para firmar los tokens JWT de autenticación.
- `CORS_ORIGIN`: Lista de orígenes de confianza permitidos por CORS, separados por comas (ej. `http://localhost,http://mi-frontend.com`).

### Frontend (`/frontend`)
- `BACKEND_URL`: URL del backend donde se enviarán las peticiones a la API `/api/` (ej. `http://backend:3000` o `https://api.licoreria.com`). Nginx sustituirá esta variable dinámicamente en tiempo de ejecución.

---

## 🚀 Despliegue Conjunto Local (Docker Compose)

Para levantar toda la plataforma localmente en un solo paso:

1. Asegúrate de estar en el directorio raíz del proyecto.
2. Inicia los contenedores en segundo plano:
   ```bash
   docker compose up -d
   ```
3. El orquestador realizará las siguientes tareas automáticamente:
   - Creará un volumen persistente llamado `licoreria-sqlite-data` para resguardar la base de datos.
   - Construirá la imagen del backend y la levantará en el puerto `3000`.
   - Empujará el esquema de base de datos y cargará los datos de semilla (**seeding**) sin sobreescribir tus productos existentes si ya hay datos registrados.
   - Construirá el frontend en modo de producción, inyectará la URL del backend en la configuración de Nginx y lo expondrá en el puerto `80`.

Puedes acceder a la plataforma desde tu navegador en: **`http://localhost/`**

---

## 🚀 Despliegue Independiente (Producción)

Si vas a desplegar cada servicio en un servidor o plataforma diferente (como AWS, Render, Fly.io, etc.), sigue estos pasos:

### 1. Desplegar el Backend
Ve a la carpeta `/backend` y compila la imagen:
```bash
docker build -t mi-usuario/licoreria-backend:latest .
```
Cuando levantes el contenedor en tu servidor, recuerda:
- **Exponer el puerto** `3000`.
- **Montar un volumen** en la ruta `/data` del contenedor para que la base de datos `dev.db` persista al reiniciar.
- **Configurar las variables de entorno**:
  - `DATABASE_URL=file:/data/dev.db`
  - `JWT_SECRET=tu-llave-secreta`
  - `CORS_ORIGIN=https://url-de-tu-frontend.com`

### 2. Desplegar el Frontend
Ve a la carpeta `/frontend` y compila la imagen:
```bash
docker build -t mi-usuario/licoreria-frontend:latest .
```
Cuando levantes el contenedor en tu servidor:
- **Exponer el puerto** `80` (o redirigir el tráfico HTTP de tu red al puerto 80 del contenedor).
- **Configurar la variable de entorno**:
  - `BACKEND_URL=https://url-de-tu-backend-desplegado.com` (ej: `https://api.licoreria.com`).

Nginx tomará automáticamente esta variable al iniciar el contenedor y enrutará todas las llamadas hechas a `/api/*` hacia esa URL.

---

## 📋 Credenciales de Prueba

Para ingresar al **Panel de Administración (Dashboard)** y gestionar productos o ver pedidos:
- **Ruta de Acceso**: `http://localhost/login` o haz clic en "Iniciar Sesión" en la barra de navegación.
- **Usuario Administrador**: `admin@licoreria.com`
- **Contraseña**: `admin123`

Para simular una compra como cliente regular:
- **Usuario Cliente**: `cliente@test.com`
- **Contraseña**: `client123`
