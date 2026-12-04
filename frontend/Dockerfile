# Build context: frontend/  (docker compose sets it)

# 1) Build the static bundle.
FROM node:22-alpine AS build
WORKDIR /app

# Install first, so dependencies are cached until package*.json changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite inlines these at build time. The defaults are relative, for use behind
# the nginx below, which proxies /api and /hubs to the API.
ARG VITE_API_URL=/api/v1
ARG VITE_SIGNALR_URL=/hubs/live
ENV VITE_API_URL=$VITE_API_URL \
    VITE_SIGNALR_URL=$VITE_SIGNALR_URL

RUN npm run build

# 2) Serve it with nginx.
FROM nginx:1.29-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
