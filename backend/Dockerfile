# Backend Dockerfile
FROM node:20-alpine AS backend
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
