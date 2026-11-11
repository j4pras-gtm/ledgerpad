# Lite chassis — hosted free tier (debranded, based on Ferrum, Apache 2.0 — see NOTICE).
# One process: the engine serves the built web client on a single port.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund --include=dev
COPY . .
RUN npm run web:build

FROM node:24-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# State never lives in the image. On Railway: attach a volume, mount it at /data,
# and everything durable (SQLite, key file, sandboxes) lands there.
ENV FERRUM_DATA_DIR=/data
# A hosted instance must answer on the public interface.
ENV FERRUM_HOST=0.0.0.0
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/web/dist ./web/dist
COPY --from=build /app/src ./src
COPY --from=build /app/tsconfig.json ./
# tsx + typescript are dev-only, but `npm start` runs the engine through tsx.
RUN mkdir -p /data \
 && cp -r node_modules/.bin/. node_modules/.bin/ 2>/dev/null || true
EXPOSE 4317
# Secrets NEVER enter this image. They come from Railway variables, e.g.:
#   FERRUM_OPENROUTER_KEY  — the fleet's provider key, seeded once at boot
#   FERRUM_DEFAULT_MODEL   — the fixed "Assistant" model id (e.g. openai/gpt-oss-20b)
#   FERRUM_MONTHLY_USD_CAP — the instance monthly spend ceiling in USD
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4317)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "start"]
