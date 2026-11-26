import { Router, Request, Response } from 'express';

export const swaggerRouter = Router();

// OpenAPI 3.0 Specification for TechVault API
export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'TechVault API - Sistema de Gestión y Tienda Tecnológica',
    version: '1.0.3',
    description: `API RESTful desarrollada con arquitectura Django REST Framework y SimpleJWT.
    
**Características clave**:
- **Autenticación**: JWT con soporte para inicio de sesión por Email o Username (\`ACCESS_TOKEN_LIFETIME = 15 minutos\`).
- **Seguridad**: Corrección de vulnerabilidades del manual (los hashes de contraseñas nunca se exponen y la actualización parcial no sobreescribe credenciales).
- **Modelo de Usuario Extendido**: Campos personalizados adicionales (\`telefono\`, \`matricula\`).
- **Patrones de Diseño GoF**: Strategy Pattern para descuentos de categorías y Facade Pattern (\`precio-final\`).`,
    contact: {
      name: 'Soporte TechVault API',
      email: 'soporte@techvault.com'
    }
  },
  servers: [
    {
      url: '/',
      description: 'Servidor Actual'
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Introduce tu token JWT de acceso obtenido en /api/v1/auth/token/'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          username: { type: 'string', example: 'admin' },
          email: { type: 'string', format: 'email', example: 'admin@techvault.com' },
          first_name: { type: 'string', example: 'Brian' },
          last_name: { type: 'string', example: 'De Jesús' },
          telefono: { type: 'string', description: 'Campo extra de contacto telefónico', example: '+52 55 1234 5678' },
          matricula: { type: 'string', description: 'Campo extra de matrícula / ID de empleado', example: 'TECH-ADM-001' },
          is_active: { type: 'boolean', example: true },
          is_staff: { type: 'boolean', example: true }
        },
        required: ['username', 'email']
      },
      UserCreateRequest: {
        type: 'object',
        properties: {
          username: { type: 'string', example: 'nuevo_usuario' },
          email: { type: 'string', format: 'email', example: 'usuario@techvault.com' },
          password: { type: 'string', format: 'password', writeOnly: true, example: 'ClaveSegura2024*' },
          first_name: { type: 'string', example: 'Nuevo' },
          last_name: { type: 'string', example: 'Usuario' },
          telefono: { type: 'string', description: 'Campo extra requerido en el proyecto', example: '+52 55 9988 7766' },
          matricula: { type: 'string', description: 'Matrícula institucional / laboral', example: 'TECH-DEV-099' },
          is_active: { type: 'boolean', default: true },
          is_staff: { type: 'boolean', default: false }
        },
        required: ['username', 'email', 'password']
      },
      UserUpdateRequest: {
        type: 'object',
        description: 'Actualización parcial o total. NOTA: Si no se envía contraseña, la contraseña existente se conserva de forma segura.',
        properties: {
          username: { type: 'string', example: 'nuevo_username' },
          email: { type: 'string', format: 'email', example: 'correo_nuevo@techvault.com' },
          password: { type: 'string', format: 'password', writeOnly: true, description: 'Opcional. Solo se actualiza si viene presente.' },
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          telefono: { type: 'string' },
          matricula: { type: 'string' },
          is_active: { type: 'boolean' },
          is_staff: { type: 'boolean' }
        }
      },
      TokenObtainPairRequest: {
        type: 'object',
        properties: {
          email: { type: 'string', description: 'Correo electrónico o username', example: 'admin@techvault.com' },
          password: { type: 'string', format: 'password', example: 'admin123' }
        },
        required: ['email', 'password']
      },
      TokenObtainPairResponse: {
        type: 'object',
        properties: {
          access: { type: 'string', description: 'Token JWT de acceso (vigencia 15 min)' },
          refresh: { type: 'string', description: 'Token JWT de refresco (vigencia 7 días)' }
        }
      },
      TokenRefreshRequest: {
        type: 'object',
        properties: {
          refresh: { type: 'string', description: 'Token de refresco válido' }
        },
        required: ['refresh']
      },
      Category: {
        type: 'object',
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          name: { type: 'string', example: 'Electronica' }
        },
        required: ['name']
      },
      Product: {
        type: 'object',
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          name: { type: 'string', example: 'Laptop Gamer Nitro RTX 4070' },
          category: { type: 'integer', description: 'ID de la categoría vinculada', example: 1 },
          description: { type: 'string', example: 'Laptop de alta gama' },
          price: { type: 'string', example: '1399.99' },
          is_active: { type: 'boolean', example: true }
        },
        required: ['name', 'price']
      },
      FinalPriceResponse: {
        type: 'object',
        properties: {
          product: { type: 'string', example: 'Laptop Gamer Nitro RTX 4070' },
          category: { type: 'string', example: 'Electronica' },
          original_price: { type: 'string', example: '1399.99' },
          final_price_with_discount: { type: 'number', example: 1259.99 }
        }
      }
    }
  },
  paths: {
    '/api/v1/auth/token/': {
      post: {
        tags: ['Autenticación JWT'],
        summary: 'Obtener par de tokens (Login con Email/Username)',
        description: 'Genera access token (15 min) y refresh token (7 días) para usuarios activos.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TokenObtainPairRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Tokens generados exitosamente',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TokenObtainPairResponse' } } }
          },
          '401': { description: 'Credenciales inválidas' }
        }
      }
    },
    '/api/v1/auth/token/refresh/': {
      post: {
        tags: ['Autenticación JWT'],
        summary: 'Refrescar token de acceso',
        description: 'Obtiene un nuevo access token usando el refresh token vigente.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TokenRefreshRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Nuevo access token otorgado',
            content: { 'application/json': { schema: { type: 'object', properties: { access: { type: 'string' } } } } }
          },
          '401': { description: 'Token de refresco expirado o inválido' }
        }
      }
    },
    '/api/v1/auth/me/': {
      get: {
        tags: ['Autenticación JWT'],
        summary: 'Datos del usuario autenticado (Endpoint me)',
        description: 'Retorna los datos del usuario logueado. REGLA DE SEGURIDAD: Nunca expone la contraseña ni su hash.',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': {
            description: 'Datos del usuario autenticado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } }
          },
          '401': { description: 'No autenticado o token expirado' }
        }
      }
    },
    '/api/v1/users/': {
      get: {
        tags: ['Gestión de Usuarios (Admin)'],
        summary: 'Listar todos los usuarios',
        description: 'Requiere permisos de administrador (is_staff = true).',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': {
            description: 'Lista de usuarios con campos personalizados (sin hashes)',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/User' } } } }
          },
          '403': { description: 'Permiso denegado (requiere IsAdminUser)' }
        }
      },
      post: {
        tags: ['Gestión de Usuarios (Admin)'],
        summary: 'Crear nuevo usuario',
        description: 'Crea un usuario cifrando su contraseña. Requiere IsAdminUser.',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCreateRequest' } } }
        },
        responses: {
          '201': {
            description: 'Usuario creado exitosamente (la contraseña no se devuelve en la respuesta)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } }
          },
          '400': { description: 'Datos inválidos o username/email duplicado' }
        }
      }
    },
    '/api/v1/users/{id}/': {
      get: {
        tags: ['Gestión de Usuarios (Admin)'],
        summary: 'Obtener detalle de un usuario',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '200': { content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          '404': { description: 'Usuario no encontrado' }
        }
      },
      patch: {
        tags: ['Gestión de Usuarios (Admin)'],
        summary: 'Actualización parcial de usuario (Parche de seguridad aplicado)',
        description: 'Modifica únicamente los campos enviados. Si no se envía contraseña, la contraseña original permanece intacta.',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserUpdateRequest' } } }
        },
        responses: {
          '200': { content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          '404': { description: 'Usuario no encontrado' }
        }
      },
      delete: {
        tags: ['Gestión de Usuarios (Admin)'],
        summary: 'Eliminar usuario',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '204': { description: 'Usuario eliminado' },
          '400': { description: 'No puedes eliminarte a ti mismo' },
          '404': { description: 'Usuario no encontrado' }
        }
      }
    },
    '/products/categories/': {
      get: {
        tags: ['Productos & Categorías'],
        summary: 'Listar categorías',
        responses: {
          '200': { content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Category' } } } } }
        }
      },
      post: {
        tags: ['Productos & Categorías'],
        summary: 'Crear categoría',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } }
        },
        responses: {
          '201': { content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } } }
        }
      }
    },
    '/products/products/': {
      get: {
        tags: ['Productos & Categorías'],
        summary: 'Listar productos (Requiere Auth)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Product' } } } } }
        }
      },
      post: {
        tags: ['Productos & Categorías'],
        summary: 'Crear producto (Requiere Auth)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } }
        },
        responses: {
          '201': { content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } }
        }
      }
    },
    '/products/precio-final/{id}/': {
      get: {
        tags: ['Patrón Facade & Strategy'],
        summary: 'Consultar precio con descuento dinámico',
        description: 'Aplica el patrón Strategy: si la categoría es Electrónica aplica 10% de descuento; de lo contrario precio normal.',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '200': { content: { 'application/json': { schema: { $ref: '#/components/schemas/FinalPriceResponse' } } } },
          '404': { description: 'Producto no encontrado' }
        }
      }
    }
  }
};

// GET /swagger.json or /swagger?format=openapi
swaggerRouter.get(['/swagger.json', '/swagger:format'], (req: Request, res: Response) => {
  res.json(openApiSpec);
});

swaggerRouter.get('/swagger', (req: Request, res: Response, next) => {
  if (req.query.format === 'openapi' || req.query.format === 'json') {
    res.json(openApiSpec);
    return;
  }
  next();
});

// GET /swagger/ (Swagger UI via CDN with full dark-friendly branding)
swaggerRouter.get(['/swagger', '/swagger/'], (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Swagger UI - TechVault API</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@5.11.0/favicon-32x32.png" />
  <style>
    body {
      margin: 0;
      background: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .topbar {
      background-color: #0f172a !important;
      padding: 12px 20px !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .topbar .wrapper .topbar-wrapper a {
      color: #38bdf8 !important;
      font-weight: 700;
      font-size: 1.15rem;
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .swagger-ui .info {
      margin: 25px 0 20px;
    }
    .swagger-ui .info .title {
      color: #0f172a;
      font-size: 2rem;
    }
    .swagger-ui .scheme-container {
      background: #f1f5f9;
      box-shadow: none;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 20px;
    }
    .techvault-nav {
      background: #1e293b;
      color: #e2e8f0;
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
    }
    .techvault-nav a {
      color: #38bdf8;
      text-decoration: none;
      margin-left: 15px;
      font-weight: 500;
    }
    .techvault-nav a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="techvault-nav">
    <div><strong>TechVault API</strong> &bull; Sistema de Gestión y Tienda Tecnológica</div>
    <div>
      <a href="/">Panel Principal</a>
      <a href="/admin/">Django Admin</a>
      <a href="/redoc/">ReDoc</a>
      <a href="/swagger.json" target="_blank">JSON OpenAPI</a>
    </div>
  </div>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function() {
      const ui = SwaggerUIBundle({
        url: "/swagger.json",
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout",
        docExpansion: "list",
        filter: true,
        persistAuthorization: true
      });
      window.ui = ui;
    };
  </script>
</body>
</html>`);
});

// GET /redoc/ (ReDoc documentation)
swaggerRouter.get(['/redoc', '/redoc/'], (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>ReDoc - TechVault API</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css?family=Montserrat:300,400,700|Roboto:300,400,700" rel="stylesheet">
  <style>
    body { margin: 0; padding: 0; }
  </style>
</head>
<body>
  <redoc spec-url='/swagger.json'></redoc>
  <script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
</body>
</html>`);
});
