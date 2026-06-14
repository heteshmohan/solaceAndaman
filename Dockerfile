# Use the official Node.js 20 image as a base
FROM node:20-slim

# Create and change to the app directory
WORKDIR /usr/src/app

# Copy application dependency manifests to the container image
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy local code to the container image
COPY . .

# Expose the port the app runs on
EXPOSE 8080

# Run the web service on container startup
CMD [ "node", "server.js" ]
