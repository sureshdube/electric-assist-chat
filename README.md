# Electric Scooter Customer Support Portal

A comprehensive customer support web application for electric scooter companies, built with a modern monorepo architecture.

## Architecture Overview

This project follows a monorepo structure with the following components:

- **Frontend** (`apps/frontend`): React SPA with Vite, TypeScript, and Tailwind CSS
- **Backend** (`apps/backend`): NestJS RESTful API with PostgreSQL
- **Mock Service** (`apps/mock-service`): Express.js service for mocking external APIs
- **Monitoring**: Prometheus and Grafana for metrics and dashboards

## Features

### Customer Features
- 🔐 Mobile number OTP authentication
- 💬 Natural language FAQ chat support
- 📎 File upload support (PDF/Word, max 2MB)
- 📋 Order inquiry and tracking
- 🎫 Support ticket creation
- 👤 Profile management
- 📱 Mobile-first responsive design

### Admin Features
- 🛠️ FAQ management (add, edit, delete)
- 📊 Chat logs and query analytics
- 🎫 Support ticket management
- 👥 Self-registration system

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- shadcn/ui component library
- React Router for navigation
- React Query for state management

### Backend
- NestJS framework
- PostgreSQL database
- TypeORM for database ORM
- JWT authentication for admins
- OTP authentication for customers
- Multer for file uploads
- Nodemailer for email notifications

### Infrastructure
- Docker and Docker Compose
- Prometheus for metrics
- Grafana for monitoring dashboards
- Gmail SMTP for email delivery

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)

### Development Setup

1. Clone the repository
```bash
git clone <repository-url>
cd scooter-support-portal
```

2. Start all services with Docker Compose
```bash
docker-compose up -d
```

3. Access the applications:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Mock Service: http://localhost:3002
   - Grafana: http://localhost:3003 (admin/admin)
   - Prometheus: http://localhost:9090

### Local Development

For frontend development:
```bash
cd apps/frontend
npm install
npm run dev
```

For backend development:
```bash
cd apps/backend
npm install
npm run start:dev
```

For mock service development:
```bash
cd apps/mock-service
npm install
npm run dev
```

## Project Structure

```
├── apps/
│   ├── frontend/           # React frontend application
│   ├── backend/            # NestJS backend API
│   └── mock-service/       # Mock external services
├── docs/                   # Documentation
├── monitoring/             # Prometheus configuration
├── docker-compose.yml      # Container orchestration
└── README.md
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/scooter_support
JWT_SECRET=your-jwt-secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3001
```

## API Documentation

The backend API provides RESTful endpoints for:

- Authentication (OTP/JWT)
- User management
- FAQ management
- Chat interactions
- File uploads
- Order management
- Support tickets

API documentation will be available at `http://localhost:3001/api` when Swagger is configured.

## Security Features

- 🔒 TLS encryption for data in transit
- 🔐 AES-256 encryption for sensitive data at rest
- 🛡️ bcrypt password hashing
- 🎫 JWT token authentication
- 📱 OTP-based mobile authentication

## Accessibility & Design

- ♿ WCAG 2.1 compliant
- 📱 Mobile-first responsive design
- 🎨 Consistent branding with Roboto font and blue color scheme
- 🌙 Dark/light theme support

## Monitoring & Observability

- 📊 Prometheus metrics collection
- 📈 Grafana dashboards
- 🎯 99.99999% uptime target
- 📝 Comprehensive logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is proprietary and confidential.

## Support

For technical support or questions, please contact the development team.
