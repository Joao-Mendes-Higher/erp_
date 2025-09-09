FROM node:24.7.0-alpine3.22

# Helpful on Alpine for native deps (e.g., sharp)
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Better caching: copy only manifest first
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Next.js serves on 3000 by default
EXPOSE 3000
ENV NODE_ENV=production

# Start the production server
CMD ["npm", "start"]