#!/bin/bash
git pull origin master
docker save -o "/home/yonic/aja-projects/image-backup/services-front-img-$(date).tar" services-front-img
docker stop services-front
docker rm services-front
docker rmi services-front-img
docker build --rm -t services-front-img .
docker run -d -p 4300:443 --restart always --name services-front services-front-img
docker image prune -f