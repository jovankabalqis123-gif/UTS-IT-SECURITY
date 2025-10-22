# 🎓 Panduan Mahasiswa - TTD-7C Digital Signature System

## 📚 Daftar Isi
1. [Setup Awal](#setup-awal)
2. [Generate Keys Sendiri](#generate-keys-sendiri)
3. [Menjalankan Aplikasi](#menjalankan-aplikasi)
4. [Deployment](#deployment)
5. [Troubleshooting](#troubleshooting)
6. [Security Best Practices](#security-best-practices)

---

## 🚀 Setup Awal

### Prerequisites
```bash
# Check Node.js version (minimum v14)
node --version

# Check npm version
npm --version

# Jika belum install Node.js:
# Download dari: https://nodejs.org/
```

### 1. Clone/Download Project
```bash
# Jika dari Git
git clone <repository-url>
cd node-ttd-7c

# Atau extract ZIP file
```

### 2. Install Dependencies
```bash
npm install
```

---

## 🔐 Generate Keys Sendiri

### Metode 1: Setup Wizard (RECOMMENDED)
```bash
node setup-wizard.js
```

**Setup Wizard akan menanyakan:**
- Nama Lengkap
- Nama Universitas/Organisasi
- Departemen/Fakultas
- Kota & Provinsi
- Email

**Output:**
- ✓ `private_key.pem` - Jangan share ke siapapun!
- ✓ `public_key.pem` - Bisa dibagikan
- ✓ `certificate.pem` - X.509 Certificate
- ✓ `config.json` - Konfigurasi aplikasi
- ✓ `.env` - Environment variables
- ✓ `DEPLOYMENT.md` - Deployment guide

### Metode 2: Manual Generation
```bash
# Generate certificate only
node generate-certificate.js
```

---

## 💻 Menjalankan Aplikasi

### Development Mode
```bash
# Start server
node server.js

# Output:
# Digital Signature Demo Server running on http://localhost:3000
```

### Akses Aplikasi
- **Main UI**: http://localhost:3000
- **Position Tool**: http://localhost:3000/position-tool
- **PDF Viewer**: http://localhost:3000/pdf-viewer

### Test dengan Sample PDF
```bash
# Generate sample KRS PDF
node create-sample-pdf.js

# File created: sample-krs.pdf
# Upload ke aplikasi untuk testing
```

---

## 🌐 Deployment

### Option 1: Deploy ke VPS/Cloud (Ubuntu)

#### 1.1. Setup Server
```bash
# SSH ke server
ssh user@your-server-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

#### 1.2. Upload Project
```bash
# Dari local machine
scp -r node-ttd-7c user@your-server-ip:/var/www/

# Atau gunakan Git
ssh user@your-server-ip
cd /var/www
git clone <your-repo>
cd node-ttd-7c
```

#### 1.3. Setup di Server
```bash
# Install dependencies
npm install --production

# Generate keys
node setup-wizard.js

# Start with PM2
pm2 start server.js --name ttd-7c

# Auto-start on reboot
pm2 startup
pm2 save
```

#### 1.4. Setup Nginx (Optional - untuk HTTPS)
```bash
# Install Nginx
sudo apt install nginx

# Create config
sudo nano /etc/nginx/sites-available/ttd-7c

# Add configuration:
```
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
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/ttd-7c /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Install SSL (Let's Encrypt)
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 2: Deploy dengan Docker

```bash
# Build image
docker build -t ttd-7c .

# Run container
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  -v $(pwd)/signed_pdfs:/app/signed_pdfs \
  --name ttd-7c-app \
  ttd-7c

# Atau gunakan docker-compose
docker-compose up -d
```

### Option 3: Deploy ke Heroku

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create ttd-7c-app

# Add buildpack
heroku buildpacks:set heroku/nodejs

# Deploy
git add .
git commit -m "Initial deployment"
git push heroku main

# Open app
heroku open
```

### Option 4: Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts untuk setup
```

---

## 🆘 Troubleshooting

### Error: "Port 3000 already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Error: "Cannot find module"
```bash
# Re-install dependencies
rm -rf node_modules package-lock.json
npm install
```

### Error: "Permission denied"
```bash
# Linux/Mac
sudo chmod +x server.js
sudo chown -R $USER:$USER .
```

### Error: "ENOENT: no such file or directory, open 'private_key.pem'"
```bash
# Generate keys terlebih dahulu
node setup-wizard.js
```

### PDF tidak bisa diupload
- Check folder permissions
- Check upload size limit (default 50MB)
- Check file format (harus PDF)

### Barcode/QR code tidak muncul
- Check jika canvas dependencies terinstall
- Pada Windows: install windows-build-tools
```bash
npm install --global windows-build-tools
```

### Verification selalu gagal
- Pastikan menggunakan keys yang sama
- Re-generate keys jika perlu
- Check file integrity

---

## 🔐 Security Best Practices

### ⚠️ CRITICAL - Jangan Pernah:
1. **Commit private keys** ke Git
2. **Share private_key.pem** ke siapapun
3. **Upload keys** ke public repositories
4. **Hardcode secrets** dalam code

### ✅ Harus Dilakukan:
1. **Backup keys** ke tempat aman (USB, cloud storage terenkripsi)
2. **Gunakan .gitignore** untuk exclude sensitive files
3. **Gunakan environment variables** untuk secrets
4. **Implementasikan HTTPS** di production
5. **Update dependencies** secara berkala
   ```bash
   npm audit
   npm audit fix
   ```

### Struktur File yang Aman
```
node-ttd-7c/
├── .env                    # ❌ DON'T COMMIT
├── config.json             # ❌ DON'T COMMIT
├── private_key.pem         # ❌ DON'T COMMIT
├── certificate.pem         # ❌ DON'T COMMIT
├── public_key.pem          # ✅ Can be shared
├── server.js               # ✅ Safe to commit
├── package.json            # ✅ Safe to commit
└── README.md               # ✅ Safe to commit
```

---

## 📊 Monitoring & Maintenance

### Check Application Status
```bash
# Jika menggunakan PM2
pm2 status
pm2 logs ttd-7c
pm2 restart ttd-7c
```

### Check Server Resources
```bash
# CPU & Memory
top
htop

# Disk usage
df -h
du -sh *

# Network
netstat -tuln
```

### Backup Strategy
```bash
# Backup keys (sekali saja, simpan aman)
tar -czf ttd-7c-keys-backup.tar.gz *.pem certificate.pem config.json
# Upload ke cloud storage atau USB

# Backup signed PDFs (berkala)
tar -czf signed-pdfs-$(date +%Y%m%d).tar.gz signed_pdfs/
```

---

## 🎯 Tugas untuk Mahasiswa

### Level 1: Basic Setup
- [ ] Clone project
- [ ] Install dependencies
- [ ] Generate keys dengan setup wizard
- [ ] Run server locally
- [ ] Test sign sample PDF

### Level 2: Understanding
- [ ] Baca code di server.js
- [ ] Understand RSA encryption
- [ ] Test semua fitur (sign, verify, QR code)
- [ ] Modify positioning coordinates
- [ ] Test dengan PDF sendiri

### Level 3: Deployment
- [ ] Deploy ke VPS atau cloud
- [ ] Setup HTTPS dengan SSL
- [ ] Configure domain name
- [ ] Test dari device lain
- [ ] Monitor application

### Level 4: Enhancement
- [ ] Add authentication system
- [ ] Implement database untuk signatures
- [ ] Add email notification
- [ ] Create API documentation
- [ ] Add unit tests

---

## 📞 Support & Resources

### Documentation
- Main README: `README.md`
- Deployment Guide: `DEPLOYMENT.md`
- Positioning Guide: `positioning-guide.md`
- Final Overview: `FINAL-SYSTEM-OVERVIEW.md`

### Useful Links
- Node.js Docs: https://nodejs.org/docs/
- Express.js: https://expressjs.com/
- PDF-lib: https://pdf-lib.js.org/
- Digital Signatures: https://en.wikipedia.org/wiki/Digital_signature

### Getting Help
1. Check documentation files
2. Read error messages carefully
3. Google the error message
4. Check Stack Overflow
5. Ask instructor/TA

---

## ✨ Good Luck!

**Remember:**
- Keep learning
- Keep your keys safe
- Test thoroughly
- Deploy responsibly
- Have fun coding!

**Happy Signing! 🎉**
