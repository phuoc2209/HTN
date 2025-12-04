FROM node:18-alpine

WORKDIR /app

# Copy shared packages
COPY ../shared ./shared

# Copy service files
COPY package.json ./
RUN npm install --production

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]










