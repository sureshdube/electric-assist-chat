# API Documentation

## Base URL
- Development: `http://localhost:3001`
- Production: `https://api.scooter-support.com`

## Authentication

### Customer Authentication (OTP)
Customers authenticate using mobile number and OTP.

#### Send OTP
```http
POST /auth/otp/send
Content-Type: application/json

{
  "phoneNumber": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "expiresIn": 300
}
```

#### Verify OTP
```http
POST /auth/otp/verify
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "phoneNumber": "+1234567890",
    "email": "user@example.com"
  }
}
```

### Admin Authentication (JWT)
Admins authenticate using email/password and receive JWT tokens.

#### Admin Login
```http
POST /auth/admin/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "password123"
}
```

#### Admin Registration
```http
POST /auth/admin/register
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "password123",
  "name": "Admin Name"
}
```

## Users

### Get Profile
```http
GET /users/profile
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newemail@example.com",
  "address": "123 Main St, City, State"
}
```

## FAQs

### Get All FAQs
```http
GET /faqs
```

### Create FAQ (Admin)
```http
POST /faqs
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "question": "How do I charge my scooter?",
  "answer": "Connect the charger to your scooter and plug into wall outlet."
}
```

### Update FAQ (Admin)
```http
PUT /faqs/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "question": "Updated question",
  "answer": "Updated answer"
}
```

### Delete FAQ (Admin)
```http
DELETE /faqs/:id
Authorization: Bearer <admin_token>
```

## Chat

### Get Chat History
```http
GET /chat/history?page=1&limit=20
Authorization: Bearer <token>
```

### Send Message
```http
POST /chat/message
Authorization: Bearer <token>
Content-Type: application/json

{
  "message": "How do I check my battery level?",
  "fileId": "optional_file_id"
}
```

### Submit Query (Unsatisfactory Response)
```http
POST /chat/query
Authorization: Bearer <token>
Content-Type: application/json

{
  "originalMessage": "How do I check my battery level?",
  "reason": "Response was not helpful",
  "additionalInfo": "I need more specific instructions"
}
```

## Orders

### Get User Orders
```http
GET /orders
Authorization: Bearer <token>
```

### Get Order Details
```http
GET /orders/:id
Authorization: Bearer <token>
```

### Get Order Status
```http
GET /orders/:id/status
Authorization: Bearer <token>
```

## Support Tickets

### Get User Tickets
```http
GET /tickets
Authorization: Bearer <token>
```

### Create Ticket
```http
POST /tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "ORDER123",
  "subject": "Delivery delay inquiry",
  "description": "My order was supposed to arrive yesterday but hasn't arrived yet.",
  "priority": "medium"
}
```

### Update Ticket Status (Admin)
```http
PUT /tickets/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "resolved",
  "adminResponse": "Your order has been expedited and will arrive tomorrow."
}
```

## File Upload

### Upload File
```http
POST /files/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file_data>
```

**Response:**
```json
{
  "fileId": "file_uuid",
  "filename": "document.pdf",
  "size": 1024000,
  "mimeType": "application/pdf"
}
```

### Download File
```http
GET /files/:id
Authorization: Bearer <token>
```

## Error Responses

All API endpoints return errors in the following format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": "Additional error details if available"
  }
}
```

### Common Error Codes
- `UNAUTHORIZED` - Invalid or missing authentication
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Invalid request data
- `RATE_LIMITED` - Too many requests
- `INTERNAL_ERROR` - Server error

## Rate Limiting

API endpoints are rate limited to prevent abuse:
- Customer endpoints: 100 requests per minute
- Admin endpoints: 200 requests per minute
- File upload: 10 requests per minute

## Pagination

List endpoints support pagination with query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `sort` - Sort field and direction (e.g., `created_at:desc`)

**Response format:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

## Filtering and Search

Some endpoints support filtering and search:
- `search` - Text search
- `status` - Filter by status
- `dateFrom` - Filter by date range start
- `dateTo` - Filter by date range end

Example:
```http
GET /tickets?search=delivery&status=open&dateFrom=2024-01-01
```