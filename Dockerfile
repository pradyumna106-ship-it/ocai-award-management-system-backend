FROM node:22-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

EXPOSE 5000

USER node

CMD ["node", "src/index.js"]
