# Stage 1: Build the backend application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./
COPY prisma ./prisma/

# Install all dependencies (including devDependencies for tsc)
RUN npm ci

# Generate Prisma Client
RUN npx prisma generate

# Copy source code and config files
COPY tsconfig.json ./
COPY src ./src

# Build TypeScript to JavaScript
RUN npm run build

# Stage 2: Final runtime environment
FROM node:20-alpine AS runner

WORKDIR /app

# Copy dependency files and configuration
COPY package*.json ./
COPY tsconfig.json ./
COPY prisma ./prisma/

# Copy dependencies and build files from builder stage
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Create a directory to host the persistent SQLite database
RUN mkdir -p /data

# Set environment defaults (can be overridden at runtime)
ENV PORT=3000
ENV DATABASE_URL="file:/data/dev.db"

# Expose port
EXPOSE 3000

# Execute migrations/db-push, seed, and run app at startup
CMD ["sh", "-c", "npx prisma db push && npx ts-node --project tsconfig.json prisma/seed.ts && node dist/app.js"]
