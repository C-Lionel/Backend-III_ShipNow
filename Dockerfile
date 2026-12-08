# STAGE 1: Instalación de dependencias de producción.
FROM node:24-trixie-slim AS dependencies

WORKDIR /app

ENV NODE_ENV=production

# Copiar los archivos de dependencias.
COPY package.json package-lock.json ./

# Instalar únicamente las dependencias de producción.
RUN npm ci --omit=dev


# STAGE 2: Imagen final de ejecución.
FROM node:24-trixie-slim AS runtime

# Directorio de trabajo dentro del contenedor.
WORKDIR /app

# Configuración del entorno de producción.
ENV NODE_ENV=production

# Copiar los archivos de configuración del proyecto.
COPY --chown=node:node package.json package-lock.json ./

# Copiar las dependencias instaladas en la primera etapa.
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules

# Copiar el código fuente de la aplicación.
COPY --chown=node:node src ./src

# Crear los directorios necesarios para logs y archivos.
RUN mkdir -p logs uploads \
    && chown -R node:node logs uploads

# Ejecutar la aplicación con un usuario sin privilegios.
USER node

# Documentar el puerto utilizado por la API.
EXPOSE 8080

# Verificar periódicamente el estado de la aplicación.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8080) + '/api/health').then(res => process.exit(res.status === 200 ? 0 : 1)).catch(() => process.exit(1))"

# Iniciar el servidor.
CMD ["node", "src/server.js"]