FROM node:18.12.0-alpine as builder

WORKDIR /app

COPY ./node_modules.zip /app

RUN unzip node_modules.zip && rm node_modules.zip

COPY ./ /app

RUN npm run deploy 

FROM nginx:alpine

COPY --from=builder /app/ssl/ssl.conf /etc/nginx/conf.d

# Supply ssl.crt and ssl.key via a read-only runtime mount at /run/secrets/loan-tls.
COPY --from=builder /app/dist /usr/share/nginx/html 
