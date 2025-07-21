# Mock Service

Express.js-based mock service for simulating external APIs and services.

## Purpose

This service provides mock implementations for:
- SMS/OTP delivery services
- External scooter tracking APIs
- Third-party notification services
- Payment gateway APIs (if needed)

## Features

- RESTful mock endpoints
- Configurable response delays
- Error simulation capabilities
- Request logging
- CORS support

## Tech Stack

- **Express.js** web framework
- **TypeScript** for type safety
- **CORS** for cross-origin requests

## Development

### Prerequisites
- Node.js 18+
- npm

### Setup
```bash
npm install
npm run dev
```

### Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── routes/                # API route handlers
├── middleware/           # Express middleware
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
└── index.ts            # Application entry point
```

## Mock Endpoints

### SMS/OTP Service
- `POST /sms/send` - Simulate SMS sending
- `POST /otp/generate` - Generate mock OTP
- `POST /otp/verify` - Verify mock OTP

### Scooter Tracking
- `GET /tracking/:orderId` - Get order tracking info
- `GET /delivery/:orderId` - Get delivery status

### Notifications
- `POST /notifications/email` - Mock email sending
- `POST /notifications/push` - Mock push notifications

## Configuration

The service can be configured via environment variables:

```bash
PORT=3002
ENABLE_DELAYS=true
DEFAULT_DELAY_MS=500
LOG_REQUESTS=true
```

## Response Simulation

The mock service can simulate various scenarios:

### Success Responses
- Standard successful API responses
- Configurable response data

### Error Simulation
- Network timeouts
- HTTP error codes (400, 401, 500, etc.)
- Rate limiting responses
- Service unavailable scenarios

### Delays
- Configurable response delays to simulate real-world latency
- Random delays for testing

## Usage Examples

### Send OTP
```bash
curl -X POST http://localhost:3002/sms/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "message": "Your OTP is: 123456"}'
```

### Track Order
```bash
curl http://localhost:3002/tracking/ORDER123
```

## Deployment

The mock service is containerized and runs alongside other services:

```bash
docker build -t scooter-mock-service .
docker run -p 3002:3002 scooter-mock-service
```

## Testing

The mock service includes basic health checks and endpoint testing:

```bash
# Health check
curl http://localhost:3002/health

# Test SMS endpoint
curl -X POST http://localhost:3002/sms/send \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "message": "Test message"}'
```

## Integration

The mock service is designed to be easily replaceable with real external services:

1. During development, use mock endpoints
2. In staging/production, replace with real service URLs
3. No changes required in frontend/backend code

## Logging

All requests and responses are logged for debugging:
- Request method and path
- Request headers and body
- Response status and body
- Response time