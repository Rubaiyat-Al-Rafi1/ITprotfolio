# IT Administrator Portfolio with Admin Panel

A modern, responsive portfolio website for IT administrators with a built-in admin panel for easy content management.

## Features

- **Modern Portfolio Website**: Beautiful, responsive design showcasing professional experience, certifications, education, and skills
- **Admin Panel**: Secure admin interface to update portfolio content without touching code
- **Authentication**: Password-protected admin access
- **Real-time Updates**: Changes reflect immediately on the portfolio
- **Easy Content Management**: Add, edit, and remove sections like experience, certifications, and education

## Tech Stack

- **Next.js 14**: React framework for production
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Modern, utility-first CSS framework
- **JSON Storage**: Simple file-based data storage (can be upgraded to a database)

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (optional):
Create a `.env.local` file:
```
JWT_SECRET=your-secret-key-here
ADMIN_PASSWORD=your-admin-password-here
```

**Note**: Default admin password is `admin123`. **Change this in production!**

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the portfolio.

Access the admin panel at [http://localhost:3000/admin](http://localhost:3000/admin)

### Production Build

Build for production:
```bash
npm run build
npm start
```

## Admin Panel Usage

1. Navigate to `/admin`
2. Login with the admin password (default: `admin123`)
3. Edit any section of the portfolio:
   - Profile information
   - Professional experience
   - Certifications and awards
   - Education and teaching
   - Skills
   - Contact information
4. Click "Save All Changes" to update the portfolio

## Project Structure

```
├── pages/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   └── portfolio/     # Portfolio data endpoints
│   ├── admin/             # Admin panel page
│   └── index.tsx          # Portfolio homepage
├── lib/
│   ├── auth.ts            # Authentication utilities
│   └── data.ts            # Data management utilities
├── data/
│   └── portfolio.json     # Portfolio data storage
└── styles/
    └── globals.css        # Global styles
```

## Security Notes

- **Change the default admin password** before deploying to production
- Set a strong `JWT_SECRET` in production
- Consider implementing rate limiting for login attempts
- For production, consider migrating to a proper database instead of JSON files
- Add HTTPS in production

## Customization

- Edit `tailwind.config.js` to customize colors and theme
- Modify `data/portfolio.json` directly or use the admin panel
- Update styles in `styles/globals.css` or component files

## License

MIT License - feel free to use this project for your portfolio!

