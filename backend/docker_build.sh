docker rm aji-container
docker image build -t aji-server .
docker run -p 3000:3000 --name aji-container aji-server:latest
