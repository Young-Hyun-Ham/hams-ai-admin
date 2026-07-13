FROM docker.cyberlogitec.com/node:22-alpine

RUN apk add --no-cache less sudo

ARG USERNAME=node
ENV DEVCONTAINER=true
#ENV CHOKIDAR_USEPOLLING=true
#ENV CHOKIDAR_INTERVAL=1000

# Setup app directory
WORKDIR /app/ai-admin-console

# Install app dependencies
COPY package*.json ./

# Change ownership to node user before installing dependencies
RUN chown -R node:node .

# Switch to node user
USER node

RUN npm install

COPY . .