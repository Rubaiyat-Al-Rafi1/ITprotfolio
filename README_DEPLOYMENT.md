# 🚀 Deployment Instructions

## ✅ Build Status: COMPLETE

Your project has been successfully built! The `.next/` folder contains all the production-ready files.

## 📦 What to Upload

### Method 1: Upload Everything (Easiest)

**Upload these folders and files to your server:**

```
✅ .next/              (Build output - REQUIRED)
✅ public/             (Static files including resume folder)
✅ pages/               (All page files)
✅ lib/                 (Library files)
✅ styles/              (CSS files)
✅ data/                (Portfolio data - IMPORTANT!)
✅ package.json         (Dependencies list)
✅ package-lock.json    (Lock file)
✅ next.config.js       (Next.js config)
✅ tsconfig.json        (TypeScript config)
✅ tailwind.config.js   (Tailwind config)
✅ postcss.config.js    (PostCSS config)
```

**Total size:** ~10-15 MB (without node_modules)

### Method 2: Upload Source Only (Smaller)

If you want to minimize upload size:

1. Upload source files only (pages/, lib/, styles/, public/, data/)
2. Upload config files (package.json, next.config.js, etc.)
3. On server: Run `npm install --production` then `npm run build`

## 🖥️ Server Setup Steps

### Step 1: Upload Files
Upload all required files to your server (e.g., `/var/www/portfolio`)

### Step 2: Install Node.js (if not installed)
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 3: Install Dependencies
```bash
cd /var/www/portfolio
npm install --production
```

### Step 4: Create Environment File
```bash
nano .env.local
```

Add these lines:
```env
JWT_SECRET=your-very-secure-secret-key-change-this
ADMIN_PASSWORD=your-secure-admin-password-change-this
NODE_ENV=production
PORT=3000
```

**Generate secure JWT_SECRET:**
```bash
openssl rand -base64 32
```

### Step 5: Ensure Data Directory Exists
```bash
mkdir -p data
# Make sure portfolio.json exists in data/
mkdir -p public/resume
```

### Step 6: Start Application

**Option A: Using PM2 (Recommended)**
```bash
npm install -g pm2
pm2 start npm --name "portfolio" -- start
pm2 save
pm2 startup
```

**Option B: Using npm directly**
```bash
npm start
```

### Step 7: Configure Nginx (Reverse Proxy)

Create `/etc/nginx/sites-available/portfolio`:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    client_max_body_size 10M;
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 8: Setup SSL (HTTPS)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## ✅ Post-Deployment Checklist

- [ ] Changed default admin password
- [ ] Set strong JWT_SECRET
- [ ] Created .env.local file
- [ ] Tested admin login at `/admin`
- [ ] Tested resume upload
- [ ] Verified portfolio displays correctly
- [ ] Setup HTTPS/SSL
- [ ] Configured PM2 auto-restart
- [ ] Setup backups for `data/portfolio.json`

## 🔧 Useful Commands

**PM2 Management:**
```bash
pm2 list              # List all processes
pm2 logs portfolio    # View logs
pm2 restart portfolio # Restart app
pm2 stop portfolio    # Stop app
pm2 monit             # Monitor resources
```

**Check Application:**
```bash
# Check if running
curl http://localhost:3000

# View logs
pm2 logs portfolio

# Check port
sudo lsof -i :3000
```

## 🆘 Troubleshooting

**Port 3000 already in use:**
```bash
sudo lsof -i :3000
kill -9 <PID>
```

**Application not starting:**
```bash
# Check logs
pm2 logs portfolio

# Check .env.local exists
ls -la .env.local

# Verify data directory
ls -la data/portfolio.json
```

**Build errors:**
```bash
# Clean and rebuild
rm -rf .next node_modules
npm install
npm run build
```

## 📝 Important Notes

1. **Security:** Always change the default admin password!
2. **Backups:** Regularly backup `data/portfolio.json`
3. **Updates:** Keep Node.js and dependencies updated
4. **Monitoring:** Use PM2 for process management
5. **HTTPS:** Always use SSL in production

## 📚 Additional Resources

- Full deployment guide: See `DEPLOYMENT.md`
- Upload checklist: See `UPLOAD_CHECKLIST.txt`
- Package guide: See `DEPLOYMENT_PACKAGE.md`

---

**Your project is ready to deploy! 🎉**

For questions or issues, refer to the detailed guides in the project files.

