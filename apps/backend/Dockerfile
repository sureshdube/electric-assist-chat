FROM node:18-alpine

# Install build dependencies for native modules
RUN apk add --no-cache python3 make g++ libc6-compat

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (excluding bcrypt initially)
RUN npm ci

# Remove bcrypt and reinstall from source for Alpine
RUN npm uninstall bcrypt && \
    npm install bcrypt --build-from-source

# Rebuild any other native modules for alpine
RUN npm rebuild --build-from-source

# Remove dev dependencies to reduce image size
RUN npm prune --production

# Copy source code
COPY . .

# Build the application
RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start:prod"]