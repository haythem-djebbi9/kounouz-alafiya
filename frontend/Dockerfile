# --- Étape 1 : build du bundle statique -------------------------------------
# Vite inline les variables VITE_* au moment du build : l'URL de l'API doit
# donc être fournie ici (build arg), pas au démarrage du conteneur.
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# --- Étape 2 : service des fichiers statiques -------------------------------
FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# 127.0.0.1 et non « localhost » : dans l'image alpine, localhost se résout
# d'abord en ::1 (IPv6) alors que nginx n'écoute qu'en IPv4. La sonde échouait
# donc toujours et le conteneur restait « unhealthy » alors que le site
# répondait normalement.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
