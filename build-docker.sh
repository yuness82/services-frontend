#!/bin/bash
git pull origin master
docker save -o "/home/yonic/aja-projects/image-backup/employment-front-img-$(date).tar" employment-front-img
docker stop employment-front
docker rm employment-front
docker rmi employment-front-img
docker build --rm -t employment-front-img .
docker run -d -p 9093:443 --restart always --name employment-front employment-front-img
docker image prune -f