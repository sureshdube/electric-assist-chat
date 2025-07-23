FROM node:18-alpine

# Install build dependencies for native modules
RUN apk add --no-cache python3 make g++ libc6-compat

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for building)
RUN npm ci

# Rebuild native modules for alpine
RUN npm rebuild bcrypt --build-from-source

# Remove dev dependencies to reduce image size
RUN npm prune --production

# Copy source code
COPY . .

# Build the application
RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start:prod"]