# ChildFund Next.js Quiz Application

This is a Next.js conversion of the original MERN Quiz Application with MySQL database.

## 🚀 Features

- User registration and quiz taking
- Multiple quiz attempts tracking
- Certificate generation (PDF/DOCX)
- Admin dashboard for managing users and submissions
- Excel export functionality
- Multi-language support
- Responsive design with Material-UI

## 📋 Prerequisites

- Node.js 18+ installed
- MySQL database running
- npm or yarn package manager

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and update with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=childfund_quiz
DB_PORT=3306
```

### 3. Database Setup

The application will automatically create the required tables on first run. Make sure your MySQL database exists:

```sql
CREATE DATABASE childfund_quiz;
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
childfund-nextjs/
├── app/
│   ├── layout.jsx          # Root layout with MUI theme
│   ├── page.jsx            # Signup page (home)
│   ├── questions/          # Quiz questions page
│   ├── thankyou/           # Thank you/results page
│   ├── admin/              # Admin dashboard
│   └── api/                # API routes
│       ├── users/          # User endpoints
│       ├── admin/          # Admin endpoints
│       └── certificates/   # Certificate endpoints
├── lib/
│   ├── db.js               # Database configuration
│   ├── models/             # Sequelize models
│   └── services/           # Business logic
├── data/
│   ├── questions.js        # Quiz questions
│   └── statesAndDistricts.js
├── public/
│   ├── 41-years.png        # Logo
│   └── certificates/       # Generated certificates
├── next.config.js
├── tailwind.config.js
└── package.json
```

## 🔧 Configuration

### Next.js Config

The `next.config.js` includes webpack configuration for PDF generation libraries and static file serving.

### Database Models

- **User**: Stores user information
- **Submission**: Tracks quiz attempts
- **Answer**: Stores individual question answers
- **Certificate**: Manages generated certificates

## 📝 API Endpoints

### Users
- `POST /api/users` - Create new user or add submission
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users/check-existing` - Check if user exists

### Admin
- `GET /api/admin/users` - Get all users with full details
- `POST /api/certificates/generate` - Generate certificate

## 🎨 Styling

- **Tailwind CSS** for utility-first styling
- **Material-UI (MUI)** for component library
- Custom theme with brand colors

## 🚧 Current Status

### ✅ Completed
- [x] Project setup and configuration
- [x] Database models and configuration
- [x] Root layout with MUI theme
- [x] Signup page (home page)
- [x] User API routes
- [x] Static assets copied

### 🔄 In Progress
- [ ] Questions page
- [ ] Thank You page
- [ ] Admin Dashboard page
- [ ] Admin API routes
- [ ] Certificate generation API
- [ ] Certificate services

### 📋 To Do
- [ ] Testing all flows
- [ ] Documentation updates
- [ ] Deployment configuration

## 🐛 Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check `.env.local` credentials
- Ensure database exists

### Module Not Found Errors
- Run `npm install` to install all dependencies
- Check import paths use `@/` alias

### PDF Generation Issues
- Ensure `pdfkit` and `canvas` are properly installed
- Check webpack configuration in `next.config.js`

## 📦 Build for Production

```bash
npm run build
npm start
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

**Note**: You'll need to host MySQL database separately (e.g., PlanetScale, AWS RDS)

### Other Platforms
- Can be deployed to any Node.js hosting platform
- Ensure MySQL database is accessible
- Set environment variables

## 📄 License

Private - ChildFund Project

## 👥 Support

For issues or questions, contact the development team.

---

**Note**: This is a conversion from the original Vite + React application. All functionality has been preserved while leveraging Next.js features for better performance and SEO.
