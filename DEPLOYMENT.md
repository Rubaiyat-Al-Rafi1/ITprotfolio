# Deployment Guide

This guide will help you deploy the IT Administrator Portfolio to a live server.

## Prerequisites

- Node.js 18+ installed on your server
- npm or yarn package manager
- A web server (Nginx or Apache) for reverse proxy (recommended)
- PM2 or similar process manager (recommended for production)

## Deployment Options

### Option 1: Traditional VPS/Server Deployment (Recommended)

#### Step 1: Prepare Files for Upload

Upload these files/folders to your server:
```
├── .next/              # Build output (generated after npm run build)
├── public/             # Static files (including resume folder)
├── data/               # Data directory (portfolio.json)
├── node_modules/       # Dependencies (or install on server)
├── pages/              # Source pages
├── lib/                # Library files
├── styles/             # Styles
├── package.json        # Dependencies list
├── package-lock.json   # Lock file
├── next.config.js      # Next.js config
├── tsconfig.json       # TypeScript config
├── tailwind.config.js  # Tailwind config
├── postcss.config.js   # PostCSS config
└── .env.local          # Environment variables (create this)
```

#### Step 2: Server Setup

1. **SSH into your server**
   ```bash
   ssh user@your-server.com
   ```

2. **Install Node.js** (if not installed)
   ```bash
   # Ubuntu/Debian
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Or use nvm
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   nvm install 18
   ```

3. **Upload project files** to your server (using FTP, SCP, or Git)
   ```bash
   # Using SCP
   scp -r . user@your-server.com:/var/www/portfolio
   
   # Or clone from Git
   git clone your-repo-url /var/www/portfolio
   ```

4. **Install dependencies**
   ```bash
   cd /var/www/portfolio
   npm install --production
   ```

5. **Create environment file**
   ```bash
   nano .env.local
   ```
   
   Add these variables:
   ```
   JWT_SECRET=your-very-secure-secret-key-change-this
   ADMIN_PASSWORD=your-secure-admin-password-change-this
   NODE_ENV=production
   PORT=3000
   ```

6. **Create data directory and portfolio.json** (if not exists)
   ```bash
   mkdir -p data
   # Copy your portfolio.json to data/portfolio.json
   ```

7. **Build the project**
   ```bash
   npm run build
   ```

8. **Install PM2** (Process Manager)
   ```bash
   npm install -g pm2
   ```

9. **Start the application with PM2**
   ```bash
   pm2 start npm --name "portfolio" -- start
   pm2 save
   pm2 startup
   ```

#### Step 3: Configure Nginx Reverse Proxy

Create Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/portfolio
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Increase max upload size for resume uploads
    client_max_body_size 10M;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Step 4: Setup SSL (HTTPS) with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### Option 2: Deploy to Vercel (Easiest)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Set environment variables** in Vercel dashboard:
   - `JWT_SECRET`
   - `ADMIN_PASSWORD`

4. **Note**: For Vercel, you may need to use serverless functions for file uploads.

### Option 3: Deploy to Railway/Render

1. Connect your GitHub repository
2. Set environment variables:
   - `JWT_SECRET`
   - `ADMIN_PASSWORD`
3. Deploy

## Important Files to Upload

### Required Files:
- ✅ All source files (`pages/`, `lib/`, `styles/`)
- ✅ Configuration files (`next.config.js`, `tsconfig.json`, etc.)
- ✅ `package.json` and `package-lock.json`
- ✅ `.env.local` (create with your secrets)
- ✅ `data/portfolio.json` (your portfolio data)
- ✅ `public/` folder (including `resume/` directory)

### Files NOT to Upload:
- ❌ `node_modules/` (install on server with `npm install`)
- ❌ `.next/` (will be generated with `npm run build`)
- ❌ `.git/` (unless using Git deployment)

## Post-Deployment Checklist

- [ ] Change default admin password
- [ ] Set strong JWT_SECRET
- [ ] Test admin panel login
- [ ] Test resume upload functionality
- [ ] Verify all pages load correctly
- [ ] Setup SSL/HTTPS
- [ ] Configure firewall (allow ports 80, 443, 3000)
- [ ] Setup automatic backups for `data/portfolio.json`
- [ ] Configure PM2 auto-restart
- [ ] Test email form functionality

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
sudo lsof -i :3000
# Kill the process
kill -9 PID
```

### PM2 Commands
```bash
pm2 list              # List all processes
pm2 logs portfolio    # View logs
pm2 restart portfolio # Restart app
pm2 stop portfolio    # Stop app
pm2 delete portfolio  # Remove from PM2
```

### Check Application Logs
```bash
# PM2 logs
pm2 logs portfolio

# Or check Next.js logs
tail -f /var/www/portfolio/.next/server.log
```

## Security Recommendations

1. **Change default admin password** immediately
2. **Use strong JWT_SECRET** (at least 32 characters)
3. **Enable HTTPS** with SSL certificate
4. **Restrict admin panel access** (consider IP whitelist)
5. **Regular backups** of `data/portfolio.json`
6. **Keep Node.js updated**
7. **Use environment variables** for all secrets
8. **Setup rate limiting** for API routes

## Backup Strategy

Create a backup script:
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
cp /var/www/portfolio/data/portfolio.json /var/www/backups/portfolio_$DATE.json
# Keep only last 7 days
find /var/www/backups -name "portfolio_*.json" -mtime +7 -delete
```

Add to crontab:
```bash
0 2 * * * /path/to/backup.sh
```

## Support

For issues or questions, check:
- Next.js documentation: https://nextjs.org/docs
- PM2 documentation: https://pm2.keymetrics.io/docs

