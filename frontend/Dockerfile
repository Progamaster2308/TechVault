# =============================================================================
# TechVault - Frontend (React + Vite) en modo desarrollo
# =============================================================================
# Imagen oficial de Node.js (Alpine = imagen ligera).
FROM node:22-alpine

WORKDIR /app

# 1) Copiar solo los manifiestos para aprovechar la caché de capas:
#    si no cambian package.json / package-lock.json, `npm install` no se repite.
COPY package*.json ./
RUN npm install

# 2) Copiar el resto del código fuente de React
COPY . .

# Puerto del servidor de desarrollo de Vite
EXPOSE 5173

# 3) PASO CLAVE: --host 0.0.0.0
# Por defecto Vite escucha solo en "localhost" (127.0.0.1) del CONTENEDOR. Ese
# localhost no es el de tu computadora: el tráfico que entra por el puerto publicado
# (5173:5173) llega a la interfaz de red del contenedor (eth0), no a su loopback, y
# el navegador muestra la página en blanco o "conexión rechazada". Con 0.0.0.0 Vite
# escucha en TODAS las interfaces y la página es accesible desde fuera.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
