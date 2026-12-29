FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
COPY package*.json ./
COPY prisma prisma
RUN npm ci --omit=dev && npx prisma generate && mkdir /app/storage && chown node /app/storage
COPY *.js ./
USER node
CMD ["sh","-c","npx prisma migrate deploy && node seed.js && node server.js"]
