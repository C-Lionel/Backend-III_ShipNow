# Imagen oficial de Node.js LTS.
FROM node:24-trixie-slim

# Directorio de trabajo dentro del contenedor.
WORKDIR /app

# Configuración del entorno de producción.
ENV NODE_ENV=production

# Copiar los archivos de dependencias.
COPY package.json package-lock.json ./

# Instalar únicamente las dependencias de producción.
RUN npm ci --omit=dev

# Copiar el código fuente de la aplicación.
COPY --chown=node:node src ./src

# Crear los directorios necesarios para logs y archivos.
RUN mkdir -p logs uploads \
    && chown -R node:node logs uploads

# Ejecutar la aplicación con un usuario sin privilegios.
USER node

# Documentar el puerto utilizado por la API.
EXPOSE 8080

# Iniciar el servidor.
CMD ["node", "src/server.js"]