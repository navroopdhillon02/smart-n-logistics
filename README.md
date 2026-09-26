# Smart N Logistics - Full Stack Website

A modern, full-stack logistics company website built with **Next.js 14**, **React**, **MongoDB**, **TypeScript**, and **Tailwind CSS**. Features a public website with 4 main pages and an admin dashboard for managing quotes and services.

## 🚀 Features

### Frontend
- ✅ **Home Page** - Hero section, stats, services overview, why choose us, CTA
- ✅ **Services Page** - 6 service offerings with detailed descriptions and features
- ✅ **About Us Page** - Company story, mission, core values, infrastructure
- ✅ **Contact Us Page** - Contact information and quote request form
- ✅ **Responsive Design** - Mobile-friendly with Tailwind CSS

### Backend
- ✅ **API Routes** - RESTful endpoints for authentication, quotes, and services
- ✅ **MongoDB Database** - Mongoose schemas for User, Service, and Quote models
- ✅ **Authentication** - JWT-based user authentication with bcrypt password hashing
- ✅ **Quote Management** - Collect and manage customer quote requests

### Admin Panel
- ✅ **Admin Dashboard** - View and manage quote requests and services
- ✅ **Quote Requests** - See all customer quote requests with status tracking
- ✅ **Services Management** - List and manage available services

## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

## 🔧 Installation & Setup

### 1. Open project
```bash
cd /Users/navroop/Desktop/test1
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the root directory with:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-logistics?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-key-change-this-in-production
```

**To get MongoDB URI:**
1. Create a MongoDB Atlas account at https://www.mongodb.com/atlas
2. Create a new cluster
3. Get your connection string from the Atlas dashboard
4. Replace `username`, `password`, and `cluster` with your credentials

### 4. Run Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
.
├── src/app/
│   ├── components/           # Reusable components (Navbar, Footer)
│   ├── api/                  # API routes
│   │   ├── auth/            # Authentication endpoints
│   │   ├── quotes/          # Quote request endpoints
│   │   └── services/        # Service endpoints
│   ├── admin/               # Admin dashboard page
│   ├── about/               # About Us page
│   ├── contact/             # Contact Us page
│   ├── services/            # Services page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── lib/                     # Utility files
│   └── mongodb.ts           # MongoDB connection
├── models/                  # MongoDB schemas
│   ├── User.ts
│   ├── Service.ts
│   └── Quote.ts
├── public/                  # Static assets
├── .env.local              # Environment variables (create this)
└── package.json
```

## 🛣️ Routes

### Public Routes
- `GET /` - Home page
- `GET /services` - Services listing
- `GET /about` - About us page
- `GET /contact` - Contact form page

### Admin Routes
- `GET /admin` - Admin dashboard

### API Routes
- `POST /api/auth` - User login/signup
- `GET /api/quotes` - Get all quotes
- `POST /api/quotes` - Submit new quote
- `GET /api/services` - Get all services
- `POST /api/services` - Create new service (admin only)

## 💾 Database Models

### User Model
```typescript
{
  email: String (unique, required)
  password: String (hashed, required)
  name: String (required)
  role: String ('admin' | 'user')
  isActive: Boolean
  timestamps: true
}
```

### Quote Model
```typescript
{
  fullName: String (required)
  email: String (required)
  phone: String (required)
  company: String (optional)
  serviceType: String (required)
  message: String (required)
  status: String ('pending' | 'reviewed' | 'responded')
  response: String (optional)
  timestamps: true
}
```

### Service Model
```typescript
{
  title: String (required)
  description: String (required)
  icon: String
  features: String[]
  image: String
  isActive: Boolean
  timestamps: true
}
```

## 🔐 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT token-based authentication
- ✅ Environment variables for sensitive data
- ✅ Type-safe TypeScript throughout

## 📦 Dependencies

### Core
- `next` - React framework
- `react` - UI library
- `react-dom` - React DOM rendering

### Database & Auth
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `next-auth` - Authentication library

### Styling
- `tailwindcss` - Utility-first CSS framework

### Development
- `typescript` - Type safety
- `eslint` - Code linting

## 🚀 Build & Deploy

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

## 📝 API Usage Examples

### Submit a Quote Request
```bash
curl -X POST http://localhost:3000/api/quotes \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+91 98765 43210",
    "company": "ABC Company",
    "serviceType": "Road Freight",
    "message": "Need shipping for 10 pallets from Delhi to Mumbai"
  }'
```

### Get All Quote Requests
```bash
curl http://localhost:3000/api/quotes
```

### User Login
```bash
curl -X POST http://localhost:3000/api/auth \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "isSignup": false
  }'
```

## 🔄 Next Steps for Production

1. **Replace Placeholder Images** - Add actual company images in `/public` folder
2. **Set Strong JWT Secret** - Generate a strong secret key
3. **Enable Email Notifications** - Implement Nodemailer for admin notifications
4. **Add Admin Authentication** - Implement proper login for admin panel
5. **Add Payment Integration** - If needed for quote requests
6. **Set Up CI/CD** - Configure GitHub Actions or similar
7. **Add Analytics** - Integrate Google Analytics or similar
8. **Implement Caching** - Add Redis for performance optimization

## 🐛 Troubleshooting

### MongoDB Connection Error
- Verify MongoDB URI in `.env.local`
- Ensure IP address is whitelisted in MongoDB Atlas
- Check network connectivity

### API Route Not Found
- Ensure files are in `src/app/api/` directory
- Use correct file naming: `route.ts` for dynamic routes

### Styling Not Working
- Rebuild with `npm run dev`
- Clear `.next` folder: `rm -rf .next`

## 📞 Support

For issues or questions, please check:
- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 📄 License

This project is provided as-is for educational and commercial use.

---

**Built with ❤️ for Smart N Logistics**
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
