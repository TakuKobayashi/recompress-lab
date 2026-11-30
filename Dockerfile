FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json vite.config.ts ./
COPY docs ./docs
COPY scripts ./scripts
COPY src ./src
RUN npm run build && npm run build:node

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=build /app/dist/node/index.mjs ./dist/node/index.mjs
COPY --from=build /app/dist/client ./dist/client
USER node
EXPOSE 8080
CMD ["node", "dist/node/index.mjs"]
