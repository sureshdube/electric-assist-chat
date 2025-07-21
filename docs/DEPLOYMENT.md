# Deployment Guide

This guide covers deployment options for the Electric Scooter Customer Support Portal.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Docker Deployment](#docker-deployment)
4. [Production Deployment](#production-deployment)
5. [Monitoring Setup](#monitoring-setup)
6. [Backup and Recovery](#backup-and-recovery)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements
- Docker 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum (8GB recommended)
- 50GB disk space
- Linux/macOS/Windows with Docker Desktop

### Domain and SSL
- Domain name configured
- SSL certificate (Let's Encrypt recommended)
- DNS records pointing to server

## Environment Configuration

### Production Environment Variables

Create `.env.production` file in the root directory:

```bash
# Database
DATABASE_URL=postgresql://postgres:secure_password@postgres:5432/scooter_support
POSTGRES_DB=scooter_support
POSTGRES_USER=postgres
POSTGRES_PASSWORD=secure_password

# JWT
JWT_SECRET=your-super-secure-jwt-secret-at-least-32-chars

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-production-email@company.com
SMTP_PASS=your-app-specific-password

# Frontend
VITE_API_URL=https://api.yourdomain.com

# Security
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# Monitoring
PROMETHEUS_ENABLED=true
GRAFANA_ADMIN_PASSWORD=secure-grafana-password
```

### SSL Configuration

Create `nginx/ssl/` directory and add:
- `fullchain.pem` - SSL certificate
- `privkey.pem` - Private key

## Docker Deployment

### Development Deployment

```bash
# Clone repository
git clone <repository-url>
cd scooter-support-portal

# Start development environment
docker-compose up -d

# Check service status
docker-compose ps
```

### Production Deployment

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/ssl/certs
    depends_on:
      - frontend
      - backend

  frontend:
    build:
      context: ./apps/frontend
      dockerfile: Dockerfile.prod
    environment:
      - VITE_API_URL=https://api.yourdomain.com
    
  backend:
    build:
      context: ./apps/backend
      dockerfile: Dockerfile.prod
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
      - NODE_ENV=production
    volumes:
      - ./uploads:/app/uploads
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    restart: unless-stopped

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_ADMIN_PASSWORD}
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana:/etc/grafana/provisioning
    restart: unless-stopped

volumes:
  postgres_data:
  prometheus_data:
  grafana_data:
```

Deploy to production:

```bash
# Load environment variables
source .env.production

# Deploy with production configuration
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Production Deployment

### Cloud Deployment (AWS)

#### EC2 Deployment

1. **Launch EC2 Instance**
   ```bash
   # Minimum t3.medium instance
   # Ubuntu 22.04 LTS
   # Security group: 80, 443, 22
   ```

2. **Install Dependencies**
   ```bash
   sudo apt update
   sudo apt install docker.io docker-compose-v2
   sudo usermod -aG docker ubuntu
   ```

3. **Deploy Application**
   ```bash
   git clone <repository-url>
   cd scooter-support-portal
   cp .env.production.example .env.production
   # Edit .env.production with your values
   docker compose -f docker-compose.prod.yml up -d
   ```

#### RDS Database

For production, consider using AWS RDS:

```bash
# Update DATABASE_URL in .env.production
DATABASE_URL=postgresql://username:password@your-rds-endpoint:5432/scooter_support
```

### Kubernetes Deployment

Create Kubernetes manifests in `k8s/` directory:

```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: scooter-support

---
# k8s/frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: scooter-support
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: scooter-support/frontend:latest
        ports:
        - containerPort: 3000
```

Deploy to Kubernetes:

```bash
kubectl apply -f k8s/
```

## Monitoring Setup

### Prometheus Configuration

Create `monitoring/prometheus.yml`:

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'backend'
    static_configs:
      - targets: ['backend:3001']

  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres:5432']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
```

### Grafana Dashboards

Import dashboards for:
- Application metrics
- Database performance
- System metrics
- Error rates and response times

### Health Checks

Implement health check endpoints:

```bash
# Application health
curl http://localhost:3001/health

# Database health
curl http://localhost:3001/health/db

# Detailed health check
curl http://localhost:3001/health/detailed
```

## Backup and Recovery

### Database Backup

Automated backup script:

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="scooter_support"

# Create backup
docker exec postgres pg_dump -U postgres $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

Schedule with cron:

```bash
# Daily backup at 2 AM
0 2 * * * /path/to/backup.sh
```

### File Backup

Backup uploaded files:

```bash
# Sync uploads to S3
aws s3 sync ./uploads s3://your-bucket/uploads/
```

### Disaster Recovery

1. **Database Recovery**
   ```bash
   docker exec -i postgres psql -U postgres -d scooter_support < backup_file.sql
   ```

2. **Application Recovery**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

## Troubleshooting

### Common Issues

#### Container Not Starting

```bash
# Check logs
docker-compose logs service-name

# Check system resources
docker system df
docker system prune
```

#### Database Connection Issues

```bash
# Test database connection
docker exec backend npm run db:test

# Check database logs
docker-compose logs postgres
```

#### SSL Certificate Issues

```bash
# Test SSL configuration
openssl s_client -connect yourdomain.com:443

# Renew Let's Encrypt certificate
certbot renew
```

### Performance Monitoring

Monitor key metrics:
- Response times
- Error rates
- Database performance
- Memory usage
- Disk space

### Log Analysis

Centralized logging with ELK stack:

```yaml
# Add to docker-compose.prod.yml
  elasticsearch:
    image: elasticsearch:7.17.0
    environment:
      - discovery.type=single-node
    
  logstash:
    image: logstash:7.17.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    
  kibana:
    image: kibana:7.17.0
    ports:
      - "5601:5601"
```

### Scaling Considerations

1. **Horizontal Scaling**
   - Multiple frontend instances
   - Load balancer configuration
   - Session management

2. **Database Scaling**
   - Read replicas
   - Connection pooling
   - Query optimization

3. **Caching**
   - Redis for session storage
   - CDN for static assets
   - API response caching

## Security Checklist

- [ ] SSL/TLS configured
- [ ] Secrets management
- [ ] Database encryption
- [ ] Regular security updates
- [ ] Firewall configuration
- [ ] Backup encryption
- [ ] Monitoring and alerting
- [ ] Incident response plan