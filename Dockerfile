FROM node:24.7.0-alpine3.22

RUN apk add --no-cache libc6-compat

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build
RUN chown -R node:node /app

EXPOSE 3000
ENV NODE_ENV=production
USER node

CMD ["npm", "start"]
