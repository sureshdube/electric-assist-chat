# Frontend - Customer Support Portal

React-based frontend application for the electric scooter customer support portal.

## Features

- Mobile-first responsive design
- Customer authentication via OTP
- Interactive FAQ chat interface
- File upload capabilities
- Order tracking and inquiry
- Support ticket management
- Profile management
- Accessibility compliant (WCAG 2.1)

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling and dev server
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **React Router** for client-side routing
- **React Query** for server state management
- **React Hook Form** for form handling
- **Zod** for schema validation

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
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables
```bash
VITE_API_URL=http://localhost:3001
```

## Project Structure

```
src/
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── auth/              # Authentication components
│   ├── chat/              # Chat interface components
│   ├── orders/            # Order-related components
│   └── tickets/           # Support ticket components
├── pages/                 # Route components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility functions
├── types/                 # TypeScript type definitions
└── assets/               # Static assets
```

## Design System

The application uses a custom design system built with Tailwind CSS:

- **Colors**: Blue primary color scheme with semantic tokens
- **Typography**: Roboto font family
- **Components**: Consistent component variants using class-variance-authority
- **Responsive**: Mobile-first breakpoints
- **Accessibility**: Focus management and ARIA labels

## Key Components

### Authentication
- OTP input component
- Mobile number validation
- Session management

### Chat Interface
- Rich text editor with emoji support
- File upload integration
- Message history
- FAQ matching

### Order Management
- Order status display
- Delivery tracking
- Support ticket creation

## Testing

```bash
npm run test
npm run test:coverage
```

## Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Deployment

The frontend is containerized and can be deployed using Docker:

```bash
docker build -t scooter-frontend .
docker run -p 3000:3000 scooter-frontend
```