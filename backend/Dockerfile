# =============================================================================
# TechVault API - Backend (Django + DRF + SimpleJWT + Swagger + MySQL)
# =============================================================================
# Imagen oficial de Python (Debian slim: ligera pero con apt para librerías).
FROM python:3.12-slim-bookworm

# PYTHONDONTWRITEBYTECODE: no genera archivos .pyc
# PYTHONUNBUFFERED: los logs de Django salen al instante en `docker compose logs`
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# Librerías del sistema operativo Linux necesarias para compilar `mysqlclient`
# (el conector de Python con MySQL):
#   - build-essential           -> compilador gcc/make
#   - default-libmysqlclient-dev -> cabeceras y librería cliente de MySQL/MariaDB
#   - pkg-config                -> mysqlclient>=2.2 lo usa para localizar la librería
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        default-libmysqlclient-dev \
        pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Primero solo requirements.txt para aprovechar la caché de capas de Docker:
# si el código cambia pero las dependencias no, este paso no se repite.
COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# Código fuente del proyecto Django
COPY . .

EXPOSE 8000

# Comando por defecto (docker-compose lo amplía con wait_for_db + migrate + seed).
# 0.0.0.0 = escuchar en todas las interfaces para ser accesible desde fuera del contenedor.
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
