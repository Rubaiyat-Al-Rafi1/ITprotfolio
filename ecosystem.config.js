// PM2 Ecosystem Configuration
// Use this file to manage your application with PM2
// Run: pm2 start ecosystem.config.js

module.exports = {
  apps: [{
    name: 'portfolio',
    script: 'npm',
    args: 'start',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    // Restart app if it uses more than 1GB of memory
  }]
};

