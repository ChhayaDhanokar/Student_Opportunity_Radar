# Build Stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Run Stage
FROM nginx:1.25-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Standard default port mapping 80
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
