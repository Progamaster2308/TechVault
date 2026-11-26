import { Router, Request, Response } from 'express';
import { ACCESS_TOKEN_LIFETIME_SECONDS, REFRESH_TOKEN_LIFETIME_SECONDS } from '../middleware/auth.js';

export const uiRouter = Router();

uiRouter.get('/', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TechVault API - Sistema de Gestión y Tienda Tecnológica</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex flex-col font-sans">
  <!-- Header -->
  <header class="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
    <div class="flex items-center space-x-3">
      <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-sky-500/20">
        <i class="fa-solid fa-microchip text-lg"></i>
      </div>
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-lg font-bold text-white leading-tight">TechVault API</h1>
          <span class="text-[10px] bg-sky-950 text-sky-400 border border-sky-800 px-2 py-0.5 rounded-full font-mono">v1.0.3</span>
        </div>
        <p class="text-xs text-slate-400">Sistema de Gestión &bull; Tienda Tecnológica &bull; Django REST Framework &amp; SimpleJWT</p>
      </div>
    </div>
    
    <!-- Quick Nav Links -->
    <div class="flex items-center space-x-3 text-xs">
      <a href="/swagger/" class="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-3 py-1.5 rounded-lg transition shadow-md shadow-sky-600/20 flex items-center gap-1.5">
        <i class="fa-solid fa-book-open"></i> Swagger UI
      </a>
      <a href="/admin/" class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-3 py-1.5 rounded-lg transition flex items-center gap-1.5">
        <i class="fa-solid fa-lock"></i> Django Admin
      </a>
      <a href="/redoc/" class="hidden md:flex bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg transition items-center gap-1.5">
        <i class="fa-solid fa-file-code"></i> ReDoc
      </a>
      <div id="authStatusBadge" class="flex items-center space-x-2 text-xs bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full">
        <span class="w-2 h-2 rounded-full bg-red-400"></span>
        <span class="text-slate-300 font-medium" id="authStatusText">No autenticado</span>
      </div>
    </div>
  </header>

  <!-- Main Container -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
    <!-- Security & Configuration Banner -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-4">
        <div class="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">
          <i class="fa-solid fa-shield-check text-sm"></i> Parche de Seguridad #1
        </div>
        <p class="text-xs text-slate-300">
          <strong>Protección de Hash:</strong> La contraseña nunca se expone en ninguna respuesta de la API, incluido <code class="text-emerald-300 font-mono">/api/v1/auth/me/</code>.
        </p>
      </div>

      <div class="bg-sky-950/40 border border-sky-800/60 rounded-xl p-4">
        <div class="flex items-center gap-2 text-sky-400 font-bold text-xs uppercase tracking-wider mb-1">
          <i class="fa-solid fa-user-shield text-sm"></i> Parche de Seguridad #2
        </div>
        <p class="text-xs text-slate-300">
          <strong>Actualización Segura:</strong> Se corrigió el bug del manual. Al actualizar un usuario sin enviar contraseña, se conserva la suya sin sobreescribirla.
        </p>
      </div>

      <div class="bg-purple-950/40 border border-purple-800/60 rounded-xl p-4">
        <div class="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider mb-1">
          <i class="fa-solid fa-clock text-sm"></i> Token Lifetime Configurado
        </div>
        <p class="text-xs text-slate-300">
          <code class="text-purple-300 font-mono">ACCESS_TOKEN_LIFETIME</code> configurado a <strong>15 minutos</strong> (${ACCESS_TOKEN_LIFETIME_SECONDS}s). Refresh: <strong>7 días</strong> (${REFRESH_TOKEN_LIFETIME_SECONDS}s).
        </p>
      </div>
    </div>

    <!-- Quick JWT Bar -->
    <div class="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <h2 class="text-sm font-semibold text-white flex items-center gap-2">
          <i class="fa-solid fa-key text-amber-400"></i> Autenticación SimpleJWT (Login con Email o Username)
        </h2>
        <p class="text-xs text-slate-400 mt-1">
          Inicia sesión con <code class="bg-slate-900 px-1 py-0.5 rounded text-sky-400">admin@techvault.com</code> o <code class="bg-slate-900 px-1 py-0.5 rounded text-sky-400">admin</code> (clave: <code class="bg-slate-900 px-1 py-0.5 rounded text-sky-400">admin123</code>).
        </p>
      </div>
      <div class="flex items-center gap-3 w-full md:w-auto">
        <button id="quickLoginBtn" onclick="quickLogin()" class="flex-1 md:flex-none px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg transition shadow-md shadow-sky-600/20 flex items-center justify-center gap-2">
          <i class="fa-solid fa-right-to-bracket"></i> Login como Admin
        </button>
        <button id="clearTokenBtn" onclick="clearToken()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-medium rounded-lg transition">
          Cerrar sesión
        </button>
      </div>
    </div>

    <!-- Active Token Display -->
    <div id="tokenDetailsCard" class="hidden bg-slate-950/60 border border-slate-800 rounded-lg p-4 font-mono text-xs">
      <div class="flex items-center justify-between mb-2">
        <span class="text-slate-400 flex items-center gap-1.5 font-sans font-medium text-xs">
          <i class="fa-solid fa-shield-halved text-emerald-400"></i> Bearer Access Token activo (Válido por 15 min)
        </span>
        <button onclick="copyToken()" class="text-sky-400 hover:text-sky-300 text-xs flex items-center gap-1 font-sans">
          <i class="fa-regular fa-copy"></i> Copiar
        </button>
      </div>
      <div id="tokenString" class="text-slate-300 break-all bg-slate-900 p-2.5 rounded border border-slate-800 max-h-24 overflow-y-auto"></div>
    </div>

    <!-- Two-column: Endpoint Runner & Live Response -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left: Interactive Endpoints -->
      <div class="lg:col-span-6 space-y-4">
        <div class="bg-slate-800/80 border border-slate-700 rounded-xl p-5">
          <h3 class="text-sm font-bold text-white mb-3 flex items-center justify-between">
            <span class="flex items-center gap-2"><i class="fa-solid fa-terminal text-sky-400"></i> Probar Endpoints de la API</span>
            <span class="text-[11px] font-normal text-slate-400">TechVault Theme</span>
          </h3>
          <div class="space-y-3">
            <!-- 1. POST /api/v1/auth/token/ -->
            <div class="border border-slate-700 bg-slate-900/50 rounded-lg p-3 hover:border-slate-600 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">POST</span>
                  <span class="font-mono text-xs text-white">/api/v1/auth/token/</span>
                </div>
                <button onclick="testObtainToken()" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded transition border border-slate-700">
                  Ejecutar
                </button>
              </div>
              <p class="text-xs text-slate-400">Obtiene access y refresh tokens usando Email y Contraseña.</p>
            </div>

            <!-- 2. GET /api/v1/auth/me/ -->
            <div class="border border-emerald-900/40 bg-emerald-950/20 rounded-lg p-3 hover:border-emerald-700 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">GET</span>
                  <span class="font-mono text-xs text-emerald-300 font-semibold">/api/v1/auth/me/</span>
                  <span class="text-[10px] bg-emerald-900/40 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700/50">Datos Personales</span>
                </div>
                <button onclick="testAuthMe()" class="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded transition font-medium">
                  Ejecutar
                </button>
              </div>
              <p class="text-xs text-slate-300">
                Retorna perfil autenticado con campos extras (<code class="text-amber-300">telefono</code>, <code class="text-amber-300">matricula</code>) sin exponer la contraseña.
              </p>
            </div>

            <!-- 3. GET /api/v1/users/ -->
            <div class="border border-slate-700 bg-slate-900/50 rounded-lg p-3 hover:border-slate-600 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">GET</span>
                  <span class="font-mono text-xs text-white">/api/v1/users/</span>
                  <span class="text-[10px] bg-red-900/30 text-red-300 px-1.5 py-0.5 rounded border border-red-800/40">IsAdminUser</span>
                </div>
                <button onclick="testListUsers()" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded transition border border-slate-700">
                  Ejecutar
                </button>
              </div>
              <p class="text-xs text-slate-400">CRUD de usuarios con el nuevo campo extra en el serializer.</p>
            </div>

            <!-- 4. PATCH /api/v1/users/3/ (Test Safe Update) -->
            <div class="border border-amber-900/40 bg-amber-950/20 rounded-lg p-3 hover:border-amber-700 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">PATCH</span>
                  <span class="font-mono text-xs text-amber-300 font-semibold">/api/v1/users/3/</span>
                  <span class="text-[10px] bg-amber-900/40 text-amber-300 px-1.5 py-0.5 rounded border border-amber-700/50">Probar Bugfix</span>
                </div>
                <button onclick="testSafeUpdateUser()" class="text-xs bg-amber-600 hover:bg-amber-500 text-white px-2.5 py-1 rounded transition font-medium">
                  Actualizar sin clave
                </button>
              </div>
              <p class="text-xs text-slate-300">
                Actualiza el teléfono sin enviar contraseña. Verifica que no se sobreescribe con la del admin.
              </p>
            </div>

            <!-- 5. GET /products/precio-final/:id/ (Strategy & Facade Pattern) -->
            <div class="border border-purple-800/40 bg-purple-950/20 rounded-lg p-3 hover:border-purple-700 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">GET</span>
                  <span class="font-mono text-xs text-purple-200 font-semibold">/products/precio-final/1/</span>
                  <span class="text-[10px] bg-purple-900/40 text-purple-300 px-1.5 py-0.5 rounded border border-purple-700/50">Facade &amp; Strategy</span>
                </div>
                <button onclick="testFinalPrice(1)" class="text-xs bg-purple-600 hover:bg-purple-500 text-white px-2.5 py-1 rounded transition font-medium">
                  Ejecutar (10% desc)
                </button>
              </div>
              <p class="text-xs text-purple-300/80">
                Calcula descuento dinámico vía Fachada + Estrategia (Laptop Gamer RTX 4070).
              </p>
            </div>

            <!-- 6. GET /products/categories/ -->
            <div class="border border-slate-700 bg-slate-900/50 rounded-lg p-3 hover:border-slate-600 transition">
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">GET</span>
                  <span class="font-mono text-xs text-white">/products/categories/</span>
                </div>
                <button onclick="testCategories()" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded transition border border-slate-700">
                  Ejecutar
                </button>
              </div>
              <p class="text-xs text-slate-400">Lista las categorías de la tienda tecnológica.</p>
            </div>
          </div>
        </div>

        <!-- Documentation Card -->
        <div class="bg-slate-800/80 border border-slate-700 rounded-xl p-5 text-xs text-slate-300 space-y-2">
          <h4 class="font-bold text-white text-sm flex items-center gap-1.5">
            <i class="fa-solid fa-circle-info text-sky-400"></i> Resumen de Cambios del Proyecto
          </h4>
          <ul class="list-disc list-inside space-y-1.5 text-slate-400">
            <li><strong class="text-slate-200">Tema Propio:</strong> <em>TechVault</em> (eliminado todo rastro de "restaurante"). Título de Swagger: <code class="text-sky-300">TechVault API - Sistema de Gestión y Tienda Tecnológica</code>.</li>
            <li><strong class="text-slate-200">Campos Extras del Modelo User:</strong> <code class="text-amber-300">telefono</code> y <code class="text-amber-300">matricula</code> implementados en el Modelo, Django Admin, Serializer y Swagger.</li>
            <li><strong class="text-slate-200">Falla de Seguridad Corregida #1:</strong> La contraseña/hash nunca se retorna en ninguna respuesta de la API.</li>
            <li><strong class="text-slate-200">Falla de Seguridad Corregida #2:</strong> En <code class="text-sky-300">partial_update</code>, si no viene contraseña en la petición se conserva la del usuario objetivo sin pisarla con la del admin.</li>
            <li><strong class="text-slate-200">ACCESS_TOKEN_LIFETIME:</strong> Configurado en 15 minutos (900 segundos).</li>
          </ul>
        </div>
      </div>

      <!-- Right: Live Output Console -->
      <div class="lg:col-span-6 flex flex-col">
        <div class="bg-slate-950 border border-slate-800 rounded-xl p-5 flex-1 flex flex-col shadow-inner">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
              <span class="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
              <span class="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
              <span class="text-xs font-mono text-slate-400 ml-2">Consola de Respuestas API</span>
            </div>
            <div class="flex items-center gap-2">
              <span id="responseStatusBadge" class="hidden text-[10px] font-mono px-2 py-0.5 rounded font-bold"></span>
              <button onclick="clearConsole()" class="text-xs text-slate-500 hover:text-slate-300">Limpiar</button>
            </div>
          </div>

          <div class="pt-3 font-mono text-xs flex-1 flex flex-col overflow-hidden">
            <div id="requestMeta" class="text-slate-500 mb-2 truncate">Listo para recibir peticiones...</div>
            <pre id="jsonOutput" class="flex-1 bg-slate-900/90 text-sky-400 p-4 rounded-lg overflow-auto border border-slate-800/80 leading-relaxed font-mono whitespace-pre-wrap">Presiona cualquier botón para probar los endpoints en vivo.</pre>
          </div>
        </div>
      </div>
    </div>
  </main>

  <footer class="border-t border-slate-800 text-center py-4 text-xs text-slate-500">
    TechVault API &bull; Django REST Framework &amp; SimpleJWT Architecture &bull; Port compatible para AI Studio
  </footer>

  <script>
    let currentToken = localStorage.getItem('django_jwt_token') || '';
    let currentRefresh = localStorage.getItem('django_jwt_refresh') || '';

    function updateAuthUI() {
      const statusBadge = document.getElementById('authStatusBadge');
      const statusText = document.getElementById('authStatusText');
      const tokenCard = document.getElementById('tokenDetailsCard');
      const tokenString = document.getElementById('tokenString');

      if (currentToken) {
        statusBadge.className = 'flex items-center space-x-2 text-xs bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-full';
        statusBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span><span class="text-emerald-300 font-medium">Autenticado JWT (15 min)</span>';
        tokenCard.classList.remove('hidden');
        tokenString.textContent = currentToken;
      } else {
        statusBadge.className = 'flex items-center space-x-2 text-xs bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full';
        statusBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-400"></span><span class="text-slate-300 font-medium">No autenticado</span>';
        tokenCard.classList.add('hidden');
        tokenString.textContent = '';
      }
    }

    function showOutput(method, url, status, data) {
      const meta = document.getElementById('requestMeta');
      const output = document.getElementById('jsonOutput');
      const badge = document.getElementById('responseStatusBadge');

      meta.textContent = \`\${method} \${url}\`;
      badge.classList.remove('hidden');
      badge.textContent = \`Status: \${status}\`;

      if (status >= 200 && status < 300) {
        badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-emerald-950 text-emerald-400 border border-emerald-800';
      } else {
        badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-rose-950 text-rose-400 border border-rose-800';
      }

      output.textContent = JSON.stringify(data, null, 2);
    }

    async function quickLogin() {
      try {
        const res = await fetch('/api/v1/auth/token/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'admin@techvault.com', password: 'admin123' })
        });
        const data = await res.json();
        showOutput('POST', '/api/v1/auth/token/', res.status, data);
        if (data.access) {
          currentToken = data.access;
          currentRefresh = data.refresh;
          localStorage.setItem('django_jwt_token', currentToken);
          localStorage.setItem('django_jwt_refresh', currentRefresh);
          updateAuthUI();
        }
      } catch (err) {
        showOutput('POST', '/api/v1/auth/token/', 500, { error: err.message });
      }
    }

    function clearToken() {
      currentToken = '';
      currentRefresh = '';
      localStorage.removeItem('django_jwt_token');
      localStorage.removeItem('django_jwt_refresh');
      updateAuthUI();
      showOutput('LOGOUT', '', 200, { message: 'Tokens eliminados de la sesión.' });
    }

    function copyToken() {
      if (!currentToken) return;
      navigator.clipboard.writeText(currentToken);
      alert('Access token copiado al portapapeles');
    }

    function clearConsole() {
      document.getElementById('requestMeta').textContent = 'Listo para recibir peticiones...';
      document.getElementById('jsonOutput').textContent = '';
      document.getElementById('responseStatusBadge').classList.add('hidden');
    }

    async function testObtainToken() {
      await quickLogin();
    }

    async function testAuthMe() {
      if (!currentToken) await quickLogin();
      try {
        const res = await fetch('/api/v1/auth/me/', {
          headers: { 'Authorization': 'Bearer ' + currentToken }
        });
        const data = await res.json();
        showOutput('GET', '/api/v1/auth/me/', res.status, data);
      } catch (err) {
        showOutput('GET', '/api/v1/auth/me/', 500, { error: err.message });
      }
    }

    async function testListUsers() {
      if (!currentToken) await quickLogin();
      try {
        const res = await fetch('/api/v1/users/', {
          headers: { 'Authorization': 'Bearer ' + currentToken }
        });
        const data = await res.json();
        showOutput('GET', '/api/v1/users/', res.status, data);
      } catch (err) {
        showOutput('GET', '/api/v1/users/', 500, { error: err.message });
      }
    }

    async function testSafeUpdateUser() {
      if (!currentToken) await quickLogin();
      try {
        // Update user 3 (Carlos Lopez) with new phone without sending password!
        const newPhone = '+52 33 ' + Math.floor(1000 + Math.random() * 9000) + ' ' + Math.floor(1000 + Math.random() * 9000);
        const res = await fetch('/api/v1/users/3/', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + currentToken
          },
          body: JSON.stringify({
            telefono: newPhone
          })
        });
        const data = await res.json();
        showOutput('PATCH', '/api/v1/users/3/ (sin password en payload)', res.status, data);
      } catch (err) {
        showOutput('PATCH', '/api/v1/users/3/', 500, { error: err.message });
      }
    }

    async function testFinalPrice(productId) {
      if (!currentToken) await quickLogin();
      try {
        const res = await fetch(\`/products/precio-final/\${productId}/\`, {
          headers: { 'Authorization': 'Bearer ' + currentToken }
        });
        const data = await res.json();
        showOutput('GET', \`/products/precio-final/\${productId}/\`, res.status, data);
      } catch (err) {
        showOutput('GET', \`/products/precio-final/\${productId}/\`, 500, { error: err.message });
      }
    }

    async function testCategories() {
      try {
        const res = await fetch('/products/categories/');
        const data = await res.json();
        showOutput('GET', '/products/categories/', res.status, data);
      } catch (err) {
        showOutput('GET', '/products/categories/', 500, { error: err.message });
      }
    }

    updateAuthUI();
  </script>
</body>
</html>`);
});
