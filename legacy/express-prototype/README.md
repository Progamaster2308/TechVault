# Prototipo original (Node.js / Express / TypeScript)

Este es el código que existía originalmente en la raíz del repositorio. Simulaba la API
de Django (rutas, JWT, Swagger y admin) con un almacén **en memoria**, por lo que los
datos se perdían en cada reinicio y no había base de datos MySQL ni frontend en React.

Se conserva solo como referencia histórica. **No forma parte de la orquestación Docker**:
el backend real ahora está en `../../backend` (Django + MySQL) y el frontend en
`../../frontend` (React + Vite). El README original está en `README.original.md`.
