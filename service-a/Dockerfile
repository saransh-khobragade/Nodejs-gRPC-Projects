FROM node:22-alpine AS build
WORKDIR /app

COPY service-a/package.json service-a/package-lock.json* ./service-a/
RUN cd service-a && npm install

COPY proto ./proto
COPY service-a ./service-a
RUN cd service-a && npm run build

FROM node:22-alpine AS runtime
WORKDIR /app

COPY --from=build /app/proto ./proto
COPY --from=build /app/service-a/package.json ./service-a/package.json
COPY --from=build /app/service-a/node_modules ./service-a/node_modules
COPY --from=build /app/service-a/dist ./service-a/dist

WORKDIR /app/service-a
EXPOSE 3001
CMD ["npm", "start"]
