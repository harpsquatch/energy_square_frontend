# Energy Square - Frontend

A modern, professional Next.js application for smart energy management and grid integration.

## 🚀 Features

- **Smart Energy Management**: Monitor and control energy consumption
- **Grid Integration**: Connect with smart grid systems
- **Marketplace**: Trade energy with other users
- **AI Advisor**: Get intelligent recommendations
- **Real-time Monitoring**: Live energy data and analytics
- **Device Management**: Control connected energy devices
- **Rewards System**: Earn points for sustainable energy practices

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with custom styling
- **Icons**: Lucide React
- **Theme**: Dark/Light mode support
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation

## 📁 Project Structure

```
fe/
├── app/                    # Next.js app directory
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/             # React components
│   ├── ui/                 # Reusable UI components
│   └── ...                 # Feature components
├── lib/                    # Utilities and configurations
│   ├── design-system.ts    # Centralized design tokens
│   ├── theme-provider.tsx  # Theme provider
│   └── utils.ts            # Utility functions
├── hooks/                  # Custom React hooks
├── styles/                 # Additional styles
└── public/                 # Static assets
```

## 🎨 Design System

The application uses a centralized design system located in `lib/design-system.ts`. This file contains:

- **Colors**: Primary, secondary, energy-specific, and status colors
- **Typography**: Font families, sizes, weights, and line heights
- **Spacing**: Consistent spacing scale
- **Shadows**: Elevation system
- **Animations**: Transition and animation configurations
- **Component Variants**: Button, card, input variants

### Key Design Principles

1. **Consistency**: All components use the same design tokens
2. **Accessibility**: WCAG 2.1 AA compliant
3. **Responsive**: Mobile-first design approach
4. **Performance**: Optimized for fast loading and smooth interactions

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

### Development Scripts

```bash
# Lint code
pnpm lint

# Fix linting issues
pnpm lint:fix

# Type checking
pnpm type-check

# Format code
pnpm format

# Check formatting
pnpm format:check

# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate coverage report
pnpm test:coverage
```

## 🧪 Testing

The project uses Jest and React Testing Library for testing:

- **Unit Tests**: Component logic and utilities
- **Integration Tests**: Component interactions
- **Coverage**: Minimum 70% coverage threshold

## 📝 Code Quality

- **ESLint**: Code linting with TypeScript support
- **Prettier**: Code formatting
- **TypeScript**: Static type checking
- **Husky**: Git hooks for quality checks

## 🎯 Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation as needed
4. Ensure all checks pass before submitting

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Support

For support and questions, please contact the development team.
