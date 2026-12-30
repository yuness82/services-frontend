FROM node:18.12.0-alpine as builder

WORKDIR /app

COPY ./ /app

RUN npm install --force

RUN npm run deploy

FROM nginx:alpine

COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html/front

EXPOSE 80
