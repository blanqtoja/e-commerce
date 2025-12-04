# image 
FROM node:24-slim

# create new dir in container
WORKDIR /app

# for better cache
# COPY package*.json ./

# copy all files to conteiner /app
COPY . .

# install dependenties with npm within container
RUN npm install 

EXPOSE 3000

# commands to run server (use plain node in production)
CMD ["node", "server.js"]
