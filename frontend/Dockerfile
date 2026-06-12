# Stage 1: Build the Angular application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# Copy the rest of the frontend source code
COPY . .

# Build the Angular application for production
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Copy the built Angular files from builder stage
# Based on angular.json, output is in dist/frontend/browser
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Copy our custom nginx template to the nginx template directory
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# Default backend URL environment variable
ENV BACKEND_URL=http://backend:3000

# Expose port 80
EXPOSE 80
