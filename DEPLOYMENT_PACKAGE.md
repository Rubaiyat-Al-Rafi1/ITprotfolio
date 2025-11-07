# Deployment Package Guide

## What Files to Upload to Your Server

### ✅ REQUIRED FILES (Upload These):

```
📦 Portfolio Project
├── 📁 .next/                    # Build output (generated after npm run build)
├── 📁 public/                    # Static files
│   └── 📁 resume/                # Resume uploads folder
│       └── .gitkeep
├── 📁 data/                      # Data directory
│   └── portfolio.json            # Your portfolio data
├── 📁 pages/                     # All page files
│   ├── 📁 api/
│   ├── 📁 admin/
│   └── index.tsx
├── 📁 lib/                       # Library files
│   ├── auth.ts
│   └── data.ts
├── 📁 styles/                    # Styles
│   └── globals.css
├── 📄 package.json               # Dependencies
├── 📄 package-lock.json          # Lock file
├── 📄 next.config.js             # Next.js config
├── 📄 tsconfig.json              # TypeScript config
├── 📄 tailwind.config.js         # Tailwind config
├── 📄 postcss.config.js          # PostCSS config
├── 📄 ecosystem.config.js        # PM2 config (optional)
├── 📄 server.js                  # Custom server (optional)
└── 📄 .env.local                 # Environment variables (CREATE THIS!)
```

### ❌ DO NOT UPLOAD:

- `node_modules/` - Install on server with `npm install --production`
- `.git/` - Unless using Git deployment
- `.env.local` - Create manually on server with your secrets
- Development files (`.vscode/`, `*.log`, etc.)

## Quick Deployment Steps

### Step 1: Prepare Files Locally

1. **Build the project** (already done):
   ```bash
   npm run build
   ```

2. **Create a deployment package** (zip these folders/files):
   - `.next/` folder
   - `public/` folder
   - `data/` folder (with portfolio.json)
   - `pages/` folder
   - `lib/` folder
   - `styles/` folder
   - All config files (package.json, next.config.js, etc.)

### Step 2: Upload to Server

**Option A: Using FTP/SFTP**
- Upload all files to `/var/www/portfolio` (or your preferred location)

**Option B: Using Git**
```bash
# On server
git clone your-repo-url /var/www/portfolio
cd /var/www/portfolio
```

**Option C: Using SCP**
```bash
scp -r . user@your-server.com:/var/www/portfolio
```

### Step 3: Server Setup

```bash
# 1. Navigate to project directory
cd /var/www/portfolio

# 2. Install dependencies
npm install --production

# 3. Create .env.local file
nano .env.local
# Add:
# JWT_SECRET=your-secret-key-here
# ADMIN_PASSWORD=your-admin-password-here
# NODE_ENV=production
# PORT=3000

# 4. Ensure data directory exists
mkdir -p data
# Make sure portfolio.json exists in data/

# 5. Ensure public/resume directory exists
mkdir -p public/resume

# 6. Build (if not already built)
npm run build

# 7. Start with PM2
npm install -g pm2
pm2 start npm --name "portfolio" -- start
pm2 save
pm2 startup
```

### Step 4: Configure Web Server (Nginx)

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
    }

    client_max_body_size 10M;
}
```

## File Structure After Deployment

```
/var/www/portfolio/
├── .next/              # Build output
├── .env.local          # Environment variables (SECRET!)
├── data/
│   └── portfolio.json  # Portfolio data
├── lib/
├── node_modules/       # Installed dependencies
├── pages/
├── public/
│   └── resume/         # Resume uploads
├── styles/
├── ecosystem.config.js
├── package.json
└── ... (other config files)
```

## Environment Variables (.env.local)

Create this file on your server:

```env
JWT_SECRET=generate-a-strong-random-secret-key-here
ADMIN_PASSWORD=your-secure-password-here
NODE_ENV=production
PORT=3000
```

**Generate JWT_SECRET:**
```bash
openssl rand -base64 32
```

## Testing After Deployment

1. Visit `http://your-domain.com` - Should see portfolio
2. Visit `http://your-domain.com/admin` - Should see login page
3. Login with your admin password
4. Test resume upload
5. Test portfolio updates

## Troubleshooting

**Port 3000 already in use:**
```bash
sudo lsof -i :3000
kill -9 <PID>
```

**Check PM2 status:**
```bash
pm2 list
pm2 logs portfolio
```

**Restart application:**
```bash
pm2 restart portfolio
```

## Security Checklist

- [ ] Changed default admin password
- [ ] Set strong JWT_SECRET
- [ ] Created .env.local with secrets
- [ ] Enabled HTTPS/SSL
- [ ] Configured firewall
- [ ] Set up backups for data/portfolio.json
- [ ] Restricted file permissions

