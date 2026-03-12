FROM node:22-alpine AS build
WORKDIR /app

COPY service-b/package.json service-b/package-lock.json* ./service-b/
RUN cd service-b && npm install

COPY proto ./proto
COPY service-b ./service-b
RUN cd service-b && npm run build

FROM node:22-alpine AS runtime
WORKDIR /app

COPY --from=build /app/proto ./proto
COPY --from=build /app/service-b/package.json ./service-b/package.json
COPY --from=build /app/service-b/node_modules ./service-b/node_modules
COPY --from=build /app/service-b/dist ./service-b/dist

WORKDIR /app/service-b
EXPOSE 3002 50051
CMD ["npm", "start"]
