# syntax=docker/dockerfile:1

# 1. Cài thư viện. Tách riêng để lần sau dùng lại nếu package-lock.json không đổi.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2. Build.
FROM node:24-alpine AS build
WORKDIR /app
# Next.js chép hai giá trị này vào code lúc build. Đây là khóa công khai, không phải bí mật.
ARG NEXT_PUBLIC_SUPABASE_URL=""
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=""
ENV NEXT_TELEMETRY_DISABLED=1 DOCKER_BUILD=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 3. Bản chạy, chỉ gồm những gì máy chủ cần.
FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# Mã commit hiện ở /api/health để biết bản nào đang chạy.
ARG GIT_SHA=local
ENV GIT_SHA=$GIT_SHA
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO /dev/null "http://127.0.0.1:$PORT/api/health" || exit 1
CMD ["node", "server.js"]
