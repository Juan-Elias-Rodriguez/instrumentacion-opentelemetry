FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY app.js instrumentation.js ./
EXPOSE 3000
# Carga temprana: el SDK se inicializa antes que Express
CMD ["node", "--require", "./instrumentation.js", "app.js"]
