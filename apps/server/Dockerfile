FROM node:22-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY apps/server/package.json apps/server/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

RUN npm ci --workspace=server --workspace=@websocket-chess/shared

COPY packages/shared packages/shared
COPY apps/server apps/server

RUN npm run build --workspace=@websocket-chess/shared \
  && npm run build --workspace=server

WORKDIR /app/apps/server

USER node

EXPOSE 8080

CMD ["node", "dist/index.js"]
