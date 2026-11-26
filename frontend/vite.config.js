import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración de Vite pensada para correr DENTRO de un contenedor Docker.
export default defineConfig({
  plugins: [react()],
  server: {
    // host: true equivale a --host 0.0.0.0 -> escucha en todas las interfaces de red.
    // Sin esto, Vite solo escucha en 127.0.0.1 DEL CONTENEDOR y el navegador del
    // host (que entra por el puerto publicado) recibe una página en blanco / conexión rechazada.
    host: true,
    port: 5173,
    strictPort: true,
    // En Windows/macOS los cambios en carpetas montadas como volumen no siempre
    // disparan eventos de archivo; el polling garantiza el hot-reload.
    watch: { usePolling: true, interval: 300 },
  },
})
