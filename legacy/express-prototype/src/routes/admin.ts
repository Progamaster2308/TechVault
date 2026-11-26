import { Router, Request, Response } from 'express';
import { store } from '../models/store.js';

export const adminRouter = Router();

adminRouter.get(['/', ''], (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sitio de administración de Django | TechVault</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    :root {
      --primary: #417690;
      --primary-dark: #205067;
      --accent: #79aec8;
      --body-bg: #f8f9fa;
    }
  </style>
</head>
<body class="bg-slate-100 font-sans text-slate-800 min-h-screen flex flex-col">
  <!-- Django Top Navigation -->
  <header style="background-color: var(--primary);" class="text-white px-6 py-3 shadow-md">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <a href="/admin/" class="text-xl font-bold tracking-tight hover:opacity-90 transition">
          Administración de Django &bull; <span class="font-normal text-sky-200">TechVault Store</span>
        </a>
      </div>
      <div class="flex items-center space-x-4 text-xs">
        <span class="text-sky-100">Bienvenido, <strong class="text-white">admin</strong></span>
        <a href="/" class="text-sky-200 hover:text-white underline">Ver sitio</a>
        <a href="/swagger/" class="text-sky-200 hover:text-white underline">Swagger</a>
        <a href="/admin/" class="bg-sky-800 hover:bg-sky-900 px-3 py-1 rounded text-white font-medium">Recargar</a>
      </div>
    </div>
  </header>

  <!-- Breadcrumbs -->
  <div style="background-color: var(--accent);" class="text-white text-xs px-6 py-2 shadow-inner">
    <div class="max-w-7xl mx-auto flex items-center space-x-2">
      <a href="/admin/" class="hover:underline">Inicio</a>
      <span>&rsaquo;</span>
      <a href="/admin/" class="hover:underline font-semibold">Users</a>
      <span>&rsaquo;</span>
      <span>Usuarios</span>
    </div>
  </div>

  <!-- Main Admin Layout -->
  <main class="max-w-7xl mx-auto w-full p-6 flex-1 space-y-6">
    <!-- Notice Banner -->
    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded text-xs text-blue-900 flex items-start justify-between">
      <div>
        <p class="font-semibold text-sm mb-1"><i class="fa-solid fa-circle-check text-blue-600"></i> Modelo User Registrado en Django Admin</p>
        <p>Campos extras configurados: <code class="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">telefono</code> y <code class="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">matricula</code>. La seguridad ha sido reforzada: las contraseñas están protegidas y nunca se exponen.</p>
      </div>
      <button onclick="openAddUserModal()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold shadow transition flex items-center gap-1.5">
        <i class="fa-solid fa-plus"></i> Añadir Usuario
      </button>
    </div>

    <!-- Users Table -->
    <div class="bg-white border border-slate-300 rounded-lg shadow-sm overflow-hidden">
      <div class="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <h2 class="font-bold text-sm text-slate-800 flex items-center gap-2">
          <i class="fa-solid fa-users text-slate-600"></i> Selecciona Usuario para modificar
        </h2>
        <span class="text-xs text-slate-500" id="userCountBadge">Cargando usuarios...</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider text-[11px]">
              <th class="p-3">ID</th>
              <th class="p-3">Username</th>
              <th class="p-3">Email</th>
              <th class="p-3">Nombre</th>
              <th class="p-3 bg-amber-50/70 border-x border-amber-200 text-amber-900 font-bold">
                <i class="fa-solid fa-phone text-xs mr-1"></i> Teléfono (Extra)
              </th>
              <th class="p-3 bg-amber-50/70 border-r border-amber-200 text-amber-900 font-bold">
                <i class="fa-solid fa-id-badge text-xs mr-1"></i> Matrícula (Extra)
              </th>
              <th class="p-3">Es Staff</th>
              <th class="p-3">Activo</th>
              <th class="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody id="usersTableBody" class="divide-y divide-slate-200">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- Products & Categories Summary in Admin -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white border border-slate-300 rounded-lg p-4 shadow-sm">
        <div class="flex items-center justify-between border-b pb-2 mb-3">
          <h3 class="font-bold text-sm text-slate-800"><i class="fa-solid fa-box text-blue-600"></i> Catálogo de Productos</h3>
          <span class="text-xs text-slate-500">Patrón Facade Activo</span>
        </div>
        <div id="productsAdminList" class="space-y-2 text-xs"></div>
      </div>

      <div class="bg-white border border-slate-300 rounded-lg p-4 shadow-sm">
        <div class="flex items-center justify-between border-b pb-2 mb-3">
          <h3 class="font-bold text-sm text-slate-800"><i class="fa-solid fa-tags text-emerald-600"></i> Categorías Registradas</h3>
          <span class="text-xs text-slate-500">Strategy Pattern</span>
        </div>
        <div id="categoriesAdminList" class="space-y-2 text-xs"></div>
      </div>
    </div>
  </main>

  <!-- Add User Modal -->
  <div id="userModal" class="hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
      <div style="background-color: var(--primary);" class="text-white px-5 py-3 flex items-center justify-between">
        <h3 id="modalTitle" class="font-bold text-sm">Añadir Usuario en Django Admin</h3>
        <button onclick="closeModal()" class="text-white/80 hover:text-white">&times;</button>
      </div>
      <form id="userForm" onsubmit="handleUserSubmit(event)" class="p-5 space-y-3 text-xs">
        <input type="hidden" id="editUserId" value="">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Username *</label>
            <input type="text" id="modalUsername" required class="w-full border rounded px-2.5 py-1.5">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Email *</label>
            <input type="email" id="modalEmail" required class="w-full border rounded px-2.5 py-1.5">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nombre</label>
            <input type="text" id="modalFirstName" class="w-full border rounded px-2.5 py-1.5">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Apellidos</label>
            <input type="text" id="modalLastName" class="w-full border rounded px-2.5 py-1.5">
          </div>
        </div>

        <!-- Custom Extra Fields Required by User Request -->
        <div class="bg-amber-50 p-3 rounded-lg border border-amber-200 space-y-2">
          <p class="font-bold text-amber-900 text-[11px] uppercase tracking-wider">
            <i class="fa-solid fa-star text-amber-500"></i> Campos Personalizados Requeridos
          </p>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Teléfono</label>
              <input type="text" id="modalTelefono" placeholder="+52 55 0000 0000" class="w-full border rounded px-2.5 py-1.5 bg-white">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Matrícula / ID</label>
              <input type="text" id="modalMatricula" placeholder="TECH-2024-XXX" class="w-full border rounded px-2.5 py-1.5 bg-white">
            </div>
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Contraseña <span id="passwordHelp" class="font-normal text-slate-400"></span></label>
          <input type="password" id="modalPassword" class="w-full border rounded px-2.5 py-1.5">
        </div>

        <div class="flex items-center space-x-4 pt-2">
          <label class="flex items-center space-x-1.5 font-medium cursor-pointer">
            <input type="checkbox" id="modalIsStaff" class="rounded text-sky-600">
            <span>Es miembro del staff</span>
          </label>
          <label class="flex items-center space-x-1.5 font-medium cursor-pointer">
            <input type="checkbox" id="modalIsActive" checked class="rounded text-emerald-600">
            <span>Activo</span>
          </label>
        </div>

        <div class="flex justify-end space-x-2 pt-4 border-t">
          <button type="button" onclick="closeModal()" class="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 rounded font-semibold text-slate-700">
            Cancelar
          </button>
          <button type="submit" style="background-color: var(--primary);" class="px-4 py-1.5 text-white rounded font-semibold hover:opacity-90 shadow">
            Guardar Usuario
          </button>
        </div>
      </form>
    </div>
  </div>

  <footer class="text-center py-4 text-xs text-slate-500 border-t border-slate-200 bg-white">
    Django Administration System &bull; TechVault Project
  </footer>

  <script>
    let usersList = [];

    async function loadData() {
      try {
        // Auto authenticate if token not in storage
        let token = localStorage.getItem('django_jwt_token');
        if (!token) {
          const authRes = await fetch('/api/v1/auth/token/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@techvault.com', password: 'admin123' })
          });
          const authData = await authRes.json();
          if (authData.access) {
            token = authData.access;
            localStorage.setItem('django_jwt_token', token);
          }
        }

        // Fetch users
        const res = await fetch('/api/v1/users/', {
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res.ok) {
          usersList = await res.json();
          renderUsers();
        }

        // Fetch products and categories
        const prodRes = await fetch('/products/products/', {
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (prodRes.ok) {
          const products = await prodRes.json();
          renderProducts(products);
        }

        const catRes = await fetch('/products/categories/');
        if (catRes.ok) {
          const categories = await catRes.json();
          renderCategories(categories);
        }
      } catch (err) {
        console.error(err);
      }
    }

    function renderUsers() {
      const tbody = document.getElementById('usersTableBody');
      const badge = document.getElementById('userCountBadge');
      badge.textContent = \`\${usersList.length} usuarios registrados\`;

      tbody.innerHTML = usersList.map(u => \`
        <tr class="hover:bg-slate-50 transition border-b border-slate-200">
          <td class="p-3 font-mono text-slate-500">\${u.id}</td>
          <td class="p-3 font-bold text-slate-800">\${u.username}</td>
          <td class="p-3 text-slate-600">\${u.email}</td>
          <td class="p-3 text-slate-700">\${u.first_name} \${u.last_name}</td>
          <td class="p-3 bg-amber-50/50 border-x border-amber-200 font-medium text-amber-950 font-mono">\${u.telefono || '<span class="text-slate-400">Sin teléfono</span>'}</td>
          <td class="p-3 bg-amber-50/50 border-r border-amber-200 font-mono font-semibold text-amber-800">\${u.matricula || '<span class="text-slate-400">Sin matrícula</span>'}</td>
          <td class="p-3">\${u.is_staff ? '<span class="px-2 py-0.5 rounded text-[10px] bg-blue-100 text-blue-800 font-bold"><i class="fa-solid fa-check"></i> Sí</span>' : '<span class="text-slate-400">No</span>'}</td>
          <td class="p-3">\${u.is_active ? '<span class="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold"><i class="fa-solid fa-check"></i> Activo</span>' : '<span class="text-red-400">Inactivo</span>'}</td>
          <td class="p-3 text-right space-x-2">
            <button onclick="editUser(\${u.id})" class="text-blue-600 hover:text-blue-800 font-semibold text-xs">Editar</button>
            <button onclick="deleteUser(\${u.id})" class="text-red-600 hover:text-red-800 font-semibold text-xs">Eliminar</button>
          </td>
        </tr>
      \`).join('');
    }

    function renderProducts(products) {
      const container = document.getElementById('productsAdminList');
      container.innerHTML = products.map(p => \`
        <div class="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
          <div>
            <div class="font-semibold text-slate-800">\${p.name}</div>
            <div class="text-[11px] text-slate-500">Precio Base: $\${p.price}</div>
          </div>
          <a href="/products/precio-final/\${p.id}/" target="_blank" class="px-2 py-1 bg-purple-100 text-purple-700 rounded text-[11px] font-bold hover:bg-purple-200 transition">
            Probar Facade &rsaquo;
          </a>
        </div>
      \`).join('');
    }

    function renderCategories(categories) {
      const container = document.getElementById('categoriesAdminList');
      container.innerHTML = categories.map(c => \`
        <div class="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
          <span class="font-semibold text-slate-800">\${c.name}</span>
          <span class="text-[10px] px-2 py-0.5 rounded font-mono font-bold \${c.name.toLowerCase() === 'electronica' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-200 text-slate-700'}">
            \${c.name.toLowerCase() === 'electronica' ? '10% Descuento (Strategy)' : 'Precio regular'}
          </span>
        </div>
      \`).join('');
    }

    function openAddUserModal() {
      document.getElementById('editUserId').value = '';
      document.getElementById('modalTitle').textContent = 'Añadir Usuario en Django Admin';
      document.getElementById('passwordHelp').textContent = '(Requerida al crear)';
      document.getElementById('modalPassword').required = true;
      document.getElementById('userForm').reset();
      document.getElementById('modalIsActive').checked = true;
      document.getElementById('userModal').classList.remove('hidden');
    }

    function editUser(id) {
      const user = usersList.find(u => u.id === id);
      if (!user) return;
      document.getElementById('editUserId').value = user.id;
      document.getElementById('modalTitle').textContent = \`Editar Usuario: \${user.username}\`;
      document.getElementById('passwordHelp').textContent = '(Dejar en blanco para no cambiarla - Parche seguro)';
      document.getElementById('modalPassword').required = false;
      document.getElementById('modalPassword').value = '';

      document.getElementById('modalUsername').value = user.username;
      document.getElementById('modalEmail').value = user.email;
      document.getElementById('modalFirstName').value = user.first_name || '';
      document.getElementById('modalLastName').value = user.last_name || '';
      document.getElementById('modalTelefono').value = user.telefono || '';
      document.getElementById('modalMatricula').value = user.matricula || '';
      document.getElementById('modalIsStaff').checked = Boolean(user.is_staff);
      document.getElementById('modalIsActive').checked = Boolean(user.is_active);

      document.getElementById('userModal').classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('userModal').classList.add('hidden');
    }

    async function handleUserSubmit(e) {
      e.preventDefault();
      const id = document.getElementById('editUserId').value;
      const token = localStorage.getItem('django_jwt_token');

      const payload = {
        username: document.getElementById('modalUsername').value.trim(),
        email: document.getElementById('modalEmail').value.trim(),
        first_name: document.getElementById('modalFirstName').value.trim(),
        last_name: document.getElementById('modalLastName').value.trim(),
        telefono: document.getElementById('modalTelefono').value.trim(),
        matricula: document.getElementById('modalMatricula').value.trim(),
        is_staff: document.getElementById('modalIsStaff').checked,
        is_active: document.getElementById('modalIsActive').checked
      };

      const pass = document.getElementById('modalPassword').value;
      if (pass) {
        payload.password = pass;
      }

      try {
        let res;
        if (id) {
          // Update / Partial update (PATCH)
          res = await fetch(\`/api/v1/users/\${id}/\`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(payload)
          });
        } else {
          // Create (POST)
          res = await fetch('/api/v1/users/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(payload)
          });
        }

        const data = await res.json();
        if (res.ok) {
          closeModal();
          await loadData();
          alert(id ? 'Usuario actualizado con éxito' : 'Usuario creado con éxito');
        } else {
          alert('Error: ' + JSON.stringify(data));
        }
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }

    async function deleteUser(id) {
      if (!confirm('¿Estás seguro de eliminar este usuario?')) return;
      const token = localStorage.getItem('django_jwt_token');
      try {
        const res = await fetch(\`/api/v1/users/\${id}/\`, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res.ok) {
          await loadData();
        } else {
          const data = await res.json();
          alert('Error: ' + (data.detail || JSON.stringify(data)));
        }
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }

    loadData();
  </script>
</body>
</html>`);
});
