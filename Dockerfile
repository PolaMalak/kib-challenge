FROM node:22-alpine

RUN apk add --no-cache python3 make g++ sqlite sqlite-dev

WORKDIR /app

COPY package*.json ./
RUN npm install --unsafe-perm && \
    npm cache clean --force

COPY . .

EXPOSE ${PORT}
CMD sh -c "npm audit fix && npm run start"
