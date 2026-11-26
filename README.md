# TechVault API · Proyecto Full Stack orquestado con Docker

**Sistema de Gestión Administrativa y Tienda de Hardware y Tecnología.**
Frontend en **React (Vite)**, Backend en **Django REST Framework + SimpleJWT + Swagger** y base de datos **MySQL 8**, cada uno en su propio contenedor y comunicados por una red interna privada de Docker. Todo se levanta con **un solo comando**, sin instalar Python, Node ni MySQL en tu computadora.

```
 Navegador (tu PC)
   │  http://localhost:5173            http://localhost:8000
   ▼                                   ▼
┌──────────────────┐  HTTP + JWT  ┌──────────────────┐  mysqlclient  ┌──────────────────┐
│ frontend         │ ───────────▶ │ backend          │ ────────────▶ │ db               │
│ React + Vite     │              │ Django + DRF     │               │ MySQL 8.0        │
│ 0.0.0.0:5173     │              │ 0.0.0.0:8000     │               │ db:3306 (privado)│
└──────────────────┘              └──────────────────┘               └────────┬─────────┘
         └──────────────── red interna: techvault_net ──────────────────────┘ │
                                                          volumen: mysql_data ◀┘
```

## 1. Requisitos

Solo necesitas **Docker Desktop** (Windows/macOS) o **Docker Engine + Docker Compose v2** (Linux) y **Git**.

```bash
docker --version          # Docker 24+ recomendado
docker compose version    # Compose v2 (comando "docker compose", con espacio)
```

## 2. Estructura del repositorio

```
.
├── backend/                  # Django (API REST)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── requirements.txt
│   ├── manage.py
│   ├── techvault/            # settings.py, urls.py, wsgi.py
│   ├── users/                # Usuario extendido (telefono, matricula), JWT, registro
│   └── products/             # Categorías, productos, Strategy + Facade de precios
├── frontend/                 # React + Vite
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── vite.config.js
│   └── src/                  # páginas: Inicio, Registro, Login, Perfil, Catálogo, Usuarios
├── legacy/express-prototype/ # Prototipo original en TypeScript/Express (ya no se ejecuta)
├── docker-compose.yml        # Orquesta los 3 servicios
├── .env.example              # Plantilla de variables de entorno
├── .dockerignore
├── .gitignore                # Incluye .env
└── README.md
```

## 3. Instalación y ejecución (paso a paso)

```bash
# 1) Clonar el repositorio
git clone https://github.com/Progamaster2308/BackendconDjangoyJWT-.git techvault
cd techvault

# 2) Crear el archivo de variables de entorno a partir de la plantilla
cp .env.example .env            # Windows PowerShell:  Copy-Item .env.example .env
#    (opcional) edita .env y cambia contraseñas y DJANGO_SECRET_KEY

# 3) Construir y levantar TODO con un solo comando
docker compose up --build -d

# 4) Ver el estado (los 3 contenedores deben aparecer "Up")
docker ps
```

La primera vez tarda unos minutos (descarga imágenes e instala dependencias). MySQL necesita ~20–40 s para inicializarse; el backend espera automáticamente a que esté sano (`healthcheck`) y luego aplica migraciones y carga datos demo.

| Servicio | URL | Descripción |
|---|---|---|
| Frontend | http://localhost:5173 | Interfaz React (registro, login, perfil, catálogo, usuarios) |
| Backend | http://localhost:8000 | Redirige a Swagger |
| Swagger UI | http://localhost:8000/swagger/ | Documentación interactiva |
| ReDoc | http://localhost:8000/redoc/ | Documentación alternativa |
| Django Admin | http://localhost:8000/admin/ | Panel de administración |
| Health | http://localhost:8000/api/v1/health/ | Estado de la API y conexión a MySQL |

### Cuentas de prueba (creadas por el seed)

| Rol | Usuario / Email | Contraseña |
|---|---|---|
| Administrador | `admin` / `admin@techvault.com` | `admin123` |
| Staff | `progamaster@techvault.com` | `progamaster` |
| Cliente | `carlos.lopez@techvault.com` | `cliente2024` |

## 4. Endpoints principales

| Endpoint | Método | Descripción | Permiso |
|---|---|---|---|
| `/api/v1/auth/register/` | POST | Registro público de usuario | Público |
| `/api/v1/auth/token/` | POST | Login (username **o** email + password) → `access` + `refresh` | Público |
| `/api/v1/auth/token/refresh/` | POST | Renueva el access token | Público |
| `/api/v1/auth/me/` | GET | Datos del usuario autenticado | `IsAuthenticated` |
| `/api/v1/users/` | GET / POST | Listar / crear usuarios | `IsAdminUser` |
| `/api/v1/users/{id}/` | GET / PUT / PATCH / DELETE | Detalle y actualización segura | `IsAdminUser` |
| `/products/categories/` | GET / POST | Categorías | Lectura pública |
| `/products/products/` | GET / POST | Productos | `IsAuthenticated` |
| `/products/precio-final/{id}/` | GET | Precio con descuento (Strategy + Facade) | `IsAuthenticated` |

Correcciones de seguridad conservadas: `password` es `write_only=True` (el hash nunca se devuelve) y `partial_update` **no** sobrescribe la contraseña del usuario con la del administrador cuando no se envía `password`.

## 5. Prueba de persistencia (volumen de MySQL)

```bash
# 1) Levantar todo
docker compose up --build -d

# 2) Registrar un usuario en http://localhost:5173/registro  (ej. alumno_docker)
#    Comprobarlo directamente en MySQL:
docker compose exec db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SELECT id, username, email, date_joined FROM users_user;"'

# 3) Apagar y eliminar los contenedores (el volumen NO se borra)
docker compose down
docker volume ls          # sigue existiendo techvault_mysql_data

# 4) Volver a encender
docker compose up -d

# 5) El usuario sigue ahí: repetir el SELECT o iniciar sesión en http://localhost:5173/login
docker compose exec db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SELECT id, username, email, date_joined FROM users_user;"'
```

> ⚠️ `docker compose down -v` **sí** borra el volumen y con él todos los datos. No lo uses durante la prueba.

## 6. Comandos útiles

```bash
docker compose logs -f backend          # logs en vivo de Django
docker compose logs -f db               # logs de MySQL
docker compose ps                       # estado + health de cada servicio
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py makemigrations   # si cambias modelos
docker compose restart backend
docker compose down                     # apagar (conserva datos)
docker compose down -v                  # apagar y BORRAR la base de datos
```
