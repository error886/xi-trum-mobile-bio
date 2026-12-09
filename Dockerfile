FROM node:22-alpine
WORKDIR /app
COPY server.js ./
COPY lib ./lib
COPY seed ./seed
COPY public ./public
ENV NODE_ENV=production PORT=80 DATA_DIR=/data
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
CMD ["node", "server.js"]
