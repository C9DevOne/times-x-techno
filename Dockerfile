# Times X Techno — production image (SvelteKit + adapter-node)
# Build:  docker build -t times-x-techno .
# Run:    docker run -d -p 3000:3000 --restart unless-stopped times-x-techno

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "build"]
