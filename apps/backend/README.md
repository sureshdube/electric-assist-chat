# Backend - Customer Support API

NestJS-based backend API for the electric scooter customer support portal.

## Default Admin Credentials

The application automatically seeds a default admin user on startup:
- **Email**: sureshsavemysocial2@gmail.com  
- **Password**: test

## Predefined FAQs

The system comes with 10 predefined frequently asked questions covering:
- Charging procedures and battery management
- Speed and range specifications  
- Folding mechanisms and storage
- Troubleshooting common issues
- Maintenance tips and best practices
- Safety gear recommendations
- Weather considerations and riding conditions
- Tire pressure checks and maintenance
- Weight limits and capacity guidelines

## Features

- RESTful API design
- JWT authentication for admins
- OTP authentication for customers
- File upload handling
- Email notifications
- PostgreSQL database integration
- Automatic data seeding
- Comprehensive logging and monitoring

## Tech Stack

- **NestJS** framework
- **TypeORM** for database operations
- **PostgreSQL** database
- **JWT** for admin authentication
- **OTP** for customer authentication
- **Multer** for file uploads
- **Nodemailer** for email services
- **bcryptjs** for password hashing

## Development

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm

### Setup
```bash
npm install
npm run start:dev
```

### Scripts
- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run lint` - Run ESLint

### Environment Variables
```bash
DATABASE_URL=postgresql://postgres:password@localhost:5432/scooter_support
JWT_SECRET=your-jwt-secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Project Structure

```
src/
├── auth/                  # Authentication modules
├── users/                 # User management
├── faqs/                  # FAQ management
├── chat/                  # Chat functionality
├── orders/                # Order management
├── tickets/               # Support tickets
├── files/                 # File upload handling
├── common/                # Shared utilities
├── config/                # Configuration
└── database/              # Database entities and migrations
```

## API Endpoints

### Authentication
- `POST /auth/otp/send` - Send OTP to mobile
- `POST /auth/otp/verify` - Verify OTP
- `POST /auth/admin/login` - Admin login
- `POST /auth/admin/register` - Admin registration

### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile

### FAQs
- `GET /faqs` - Get all FAQs
- `POST /faqs` - Create FAQ (admin)
- `PUT /faqs/:id` - Update FAQ (admin)
- `DELETE /faqs/:id` - Delete FAQ (admin)

### Chat
- `GET /chat/history` - Get chat history
- `POST /chat/message` - Send chat message
- `POST /chat/query` - Submit unsatisfactory query

### Orders
- `GET /orders` - Get user orders
- `GET /orders/:id` - Get order details
- `GET /orders/:id/status` - Get order status

### Tickets
- `GET /tickets` - Get user tickets
- `POST /tickets` - Create support ticket
- `PUT /tickets/:id` - Update ticket status (admin)

### Files
- `POST /files/upload` - Upload file
- `GET /files/:id` - Download file

## Database Schema

### Core Entities
- **Users** - Customer information
- **Admins** - Admin user accounts
- **FAQs** - Frequently asked questions
- **ChatMessages** - Chat interaction history
- **Orders** - Scooter order information
- **Tickets** - Support ticket records
- **Files** - Uploaded file metadata

### Relationships
- Users have many ChatMessages
- Users have many Orders
- Users have many Tickets
- Orders have many Tickets
- ChatMessages can reference Files

## Security

- Password hashing with bcryptjs
- JWT token validation
- OTP generation and validation
- File upload restrictions (type, size)
- SQL injection prevention via TypeORM
- CORS configuration

## Testing

```bash
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Deployment

The backend is containerized and can be deployed using Docker:

```bash
docker build -t scooter-backend .
docker run -p 3001:3001 scooter-backend
```

## Monitoring

The application exposes metrics for Prometheus monitoring:
- Request duration
- Error rates
- Database connection status
- Custom business metrics

## Logging

Structured logging is implemented throughout the application:
- Request/response logging
- Error tracking
- Business event logging
- Performance metrics