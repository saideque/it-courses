# Fastify API image. Build with the REPO ROOT as context (needs the pnpm
# workspace + packages/shared):
#   docker build -f apps/api/Dockerfile -t codehive-api .
# On Railway: set the service Root Directory to the repo root and Dockerfile
# path to apps/api/Dockerfile.
FROM node:20-slim

# openssl is required by Prisma's query engine on slim images.
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@9

WORKDIR /app

# Install deps first (better layer caching). Dev deps are needed to build.
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
# Install only the API subtree (api + shared), not the web app.
RUN pnpm install --frozen-lockfile --prod=false --filter "@it-courses/api..."

# Sources
COPY packages/shared packages/shared
COPY apps/api apps/api

# Generate the Prisma client for THIS container's platform, then compile.
RUN pnpm --filter @it-courses/api run db:generate
RUN pnpm --filter @it-courses/api run build

WORKDIR /app/apps/api

ENV PORT=4000
EXPOSE 4000

# NODE_ENV, DATABASE_URL, JWT secrets, etc. are provided by the platform.
CMD ["node", "dist/index.js"]
