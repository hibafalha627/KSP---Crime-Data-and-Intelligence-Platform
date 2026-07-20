FROM node:20-bullseye-slim
WORKDIR /usr/src/app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run prisma:generate
RUN npm run build
EXPOSE 4000
CMD ["sh", "-c", "npm run prisma:db:push && npm run seed && npm run start"]
