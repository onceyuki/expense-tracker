# Stage 1: Build the Vue SPA
FROM node:20-alpine AS frontend-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Production Node.js server hosting both /api and the built SPA
FROM node:20-alpine

# Alpine ships without OpenSSL; Prisma's engine binaries require libssl at runtime
RUN apk add --no-cache openssl

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci && npm cache clean --force

COPY backend/prisma ./prisma
RUN ./node_modules/.bin/prisma generate

COPY backend/src ./src
COPY --from=frontend-build /app/frontend/dist ./public

ENV NODE_ENV=production
EXPOSE 10000

# Apply pending Prisma migrations on startup, then start Express on $PORT
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node src/server.js"]
