# AI Content Planner

A complete SaaS application for AI-powered content planning with Stripe subscription integration.

## Features

- **Landing Page** with pricing and feature showcase
- **User Authentication** with email/password
- **Stripe Integration** for subscription payments
- **Protected Dashboard** accessible only to subscribers
- **Subscription Management** with automatic webhook handling
- **Responsive Design** with Tailwind CSS

## Tech Stack

- **Framework:** Next.js 14 with TypeScript
- **Database:** SQLite with Prisma ORM
- **Authentication:** NextAuth.js
- **Payments:** Stripe
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

## Prerequisites

- Node.js 18+ installed
- Stripe account with API keys
- npm or yarn package manager

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="your-random-secret-string-here"
NEXTAUTH_URL="http://localhost:3000"

# Stripe (use your actual keys)
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Product & Price IDs (already configured)
NEXT_PUBLIC_STRIPE_PRODUCT_ID="prod_TVf2Oz7bFP5LX6"
NEXT_PUBLIC_STRIPE_PRICE_ID="price_1SYdiS15KrVrjC43er2k9uiD"
```

### Getting Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Get your API keys from **Developers > API keys**
3. For webhook secret:
   - Go to **Developers > Webhooks**
   - Click **Add endpoint**
   - URL: `http://localhost:3000/api/stripe/webhook` (for local testing)
   - Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`
   - Copy the webhook signing secret

### Generate NextAuth Secret

```bash
openssl rand -base64 32
```

## Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Set up the database:**

```bash
npm run prisma:push
```

This will create the SQLite database and apply the schema.

3. **Generate Prisma Client:**

```bash
npm run prisma:generate
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

## Testing Stripe Integration

### Local Testing with Stripe CLI

1. Install [Stripe CLI](https://stripe.com/docs/stripe-cli)

2. Login to Stripe:
```bash
stripe login
```

3. Forward webhooks to local endpoint:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

4. Use test card numbers:
   - **Success:** 4242 4242 4242 4242
   - **Decline:** 4000 0000 0000 0002
   - Use any future expiry date, any 3-digit CVC, and any ZIP code

## Application Flow

1. **User Registration**
   - Visit homepage
   - Click "Get Started" or "Sign Up"
   - Create account with email/password

2. **Authentication**
   - Sign in with credentials
   - Session managed by NextAuth.js

3. **Dashboard Access**
   - Redirected to dashboard after login
   - If no active subscription, prompted to subscribe

4. **Subscription**
   - Click "Subscribe Now"
   - Redirected to Stripe Checkout
   - Complete payment with test card
   - Webhook updates subscription status
   - Full dashboard access granted

## Project Structure

```
ai-content-planner/
├── pages/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth].ts  # NextAuth configuration
│   │   │   └── register.ts        # User registration
│   │   └── stripe/
│   │       ├── create-checkout-session.ts
│   │       ├── webhook.ts
│   │       └── subscription.ts
│   ├── auth/
│   │   ├── signin.tsx
│   │   └── register.tsx
│   ├── dashboard.tsx
│   ├── index.tsx                   # Landing page
│   └── _app.tsx
├── prisma/
│   └── schema.prisma               # Database schema
├── lib/
│   ├── prisma.ts                   # Prisma client
│   └── stripe.ts                   # Stripe client
├── styles/
│   └── globals.css
├── types/
│   └── next-auth.d.ts
├── middleware.ts                   # Route protection
└── package.json
```

## Database Schema

The application uses the following models:

- **User:** User accounts with authentication
- **Account:** OAuth accounts (NextAuth)
- **Session:** User sessions
- **Subscription:** Stripe subscription data
- **VerificationToken:** Email verification tokens

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/signin` - Sign in with credentials
- `POST /api/auth/signout` - Sign out user

### Stripe
- `POST /api/stripe/create-checkout-session` - Create Stripe checkout
- `POST /api/stripe/webhook` - Handle Stripe webhooks
- `GET /api/stripe/subscription` - Get user subscription status

## Stripe Webhook Events

The application handles the following Stripe events:

- `checkout.session.completed` - Creates subscription after successful payment
- `customer.subscription.updated` - Updates subscription status
- `customer.subscription.deleted` - Marks subscription as canceled
- `invoice.payment_succeeded` - Updates subscription after successful payment
- `invoice.payment_failed` - Marks subscription as past due

## Deployment

### Environment Variables for Production

Make sure to set all environment variables in your production environment:
- Use production Stripe keys
- Set `NEXTAUTH_URL` to your production domain
- Use a secure random string for `NEXTAUTH_SECRET`

### Database Migration

For production, consider using PostgreSQL instead of SQLite:

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Update DATABASE_URL in .env to PostgreSQL connection string

3. Run migrations:
```bash
npm run prisma:push
```

## Security Notes

- Never commit `.env` file to version control
- Use environment-specific API keys
- Verify webhook signatures in production
- Use HTTPS in production
- Regularly rotate API keys and secrets

## Support

For issues or questions, please check:
- [Next.js Documentation](https://nextjs.org/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Prisma Documentation](https://www.prisma.io/docs)

## License

MIT
