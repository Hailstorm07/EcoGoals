# EcoGoals - Gamify Your Sustainable Lifestyle

A modern web application that gamifies sustainable living through challenges, social features, and progress tracking.

## Features

- 🏆 **Challenge System** - Join eco-friendly challenges and track progress
- 📊 **Progress Tracking** - Daily check-ins with points and streaks
- 👥 **Social Features** - Connect with friends and share your journey
- 🏅 **Achievements** - Unlock badges and climb leaderboards
- 📱 **Responsive Design** - Works perfectly on all devices

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Icons**: Lucide React

## Quick Start

### Prerequisites
- Node.js 18+ 
- A Supabase project

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd ecogoals
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run database migrations
```bash
# Apply all migrations to your Supabase database
# Copy the SQL files from supabase/migrations/ and run them in your Supabase SQL editor
```

5. Start development server
```bash
npm run dev
```

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Netlify
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

### Deploy to Vercel
1. Connect your repository to Vercel
2. Framework preset: Vite
3. Add environment variables in Vercel dashboard

## Database Schema

The application uses the following main tables:
- `profiles` - User profiles and stats
- `challenges` - Available challenges
- `user_challenges` - User's active challenges
- `check_ins` - Daily progress tracking
- `friendships` - Social connections
- `badges` - Achievement system

## Demo Credentials

For testing purposes:
- Email: `alex@example.com`
- Password: `password`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

Proprietary License – All rights reserved. Please contact [kumaraniket1188@gmail.com] for usage rights.
