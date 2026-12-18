
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5000
ENV FLY_PRIVATE_IP=0.0.0.0

EXPOSE 5000

CMD ["npm", "start"]
