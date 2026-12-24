# Stage 1: build the single-page map (ARM64 / Raspberry Pi 5 friendly)
FROM node:22-alpine AS builder
WORKDIR /app
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# pnpm version comes from "packageManager" in package.json
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# 3d-engine is downloaded from GitHub at the version pinned in pnpm-lock.yaml
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# Stage 2: static server
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/healthz || exit 1
