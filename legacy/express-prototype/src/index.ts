import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';
import { productsRouter } from './routes/products.js';
import { swaggerRouter } from './routes/swagger.js';
import { adminRouter } from './routes/admin.js';
import { uiRouter } from './routes/ui.js';
import { ACCESS_TOKEN_LIFETIME_SECONDS } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const HOST = '0.0.0.0';

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger & ReDoc Documentation
app.use('/', swaggerRouter);

// Django Admin Interface
app.use('/admin', adminRouter);

// UserApiViewSet: /api/v1/users/
app.use('/api/v1/users', usersRouter);

// Auth & SimpleJWT endpoints: /api/v1/auth/* and legacy /api/*
app.use('/api/v1', authRouter);
app.use('/api', authRouter);

// Products and Design Patterns routes: /products/*
app.use('/products', productsRouter);

// Interactive UI at root
app.use('/', uiRouter);

// 404 handler matching Django REST Framework standards
app.use((_req, res) => {
  res.status(404).json({ detail: 'Not found.' });
});

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[TechVault API Error]', err);
  res.status(500).json({ detail: 'A server error occurred.' });
});

app.listen(PORT, HOST, () => {
  console.log(`====================================================`);
  console.log(`🚀 TechVault API - Sistema de Gestión y Tienda`);
  console.log(`🌐 Server running at http://${HOST}:${PORT}`);
  console.log(`📖 Swagger UI at http://${HOST}:${PORT}/swagger/`);
  console.log(`📋 ReDoc at http://${HOST}:${PORT}/redoc/`);
  console.log(`🔒 Django Admin at http://${HOST}:${PORT}/admin/`);
  console.log(`⏱️ ACCESS_TOKEN_LIFETIME configured to ${ACCESS_TOKEN_LIFETIME_SECONDS}s (15 min)`);
  console.log(`====================================================`);
});
