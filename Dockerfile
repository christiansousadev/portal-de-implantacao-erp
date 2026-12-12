FROM node:22-alpine
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["sh","-c","npm run db:migrate && npm run db:seed && npm start"]
