# Lightweight Production Container for Masjidul Muhaymin Mahall System
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Copy application files (Zero external npm dependencies needed)
COPY package.json ./
COPY server.js ./
COPY public ./public
COPY data ./data

# Persistent data directory
VOLUME ["/app/data"]

EXPOSE 8080

CMD ["node", "server.js"]
