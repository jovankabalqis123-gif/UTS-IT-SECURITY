const readline = require('readline');
const crypto = require('crypto');
const fs = require('fs');
const forge = require('node-forge');
const path = require('path');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║   TTD-7C Setup Wizard - Digital Signature System Setup    ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

async function setupWizard() {
    try {
        console.log('🔧 Selamat datang di Setup Wizard TTD-7C!\n');
        console.log('Setup ini akan membantu Anda:\n');
        console.log('  1. Generate Private & Public Key pairs');
        console.log('  2. Generate X.509 Certificates');
        console.log('  3. Konfigurasi aplikasi');
        console.log('  4. Setup database signature (optional)\n');

        // Check if keys already exist
        const privateKeyExists = fs.existsSync('private_key.pem');
        const certificateExists = fs.existsSync('certificate.pem');

        if (privateKeyExists || certificateExists) {
            console.log('⚠️  WARNING: Key files sudah ada!');
            console.log('   - private_key.pem:', privateKeyExists ? '✓ EXISTS' : '✗ NOT FOUND');
            console.log('   - certificate.pem:', certificateExists ? '✓ EXISTS' : '✗ NOT FOUND\n');
            
            const overwrite = await question('Apakah Anda ingin overwrite keys yang sudah ada? (yes/no): ');
            if (overwrite.toLowerCase() !== 'yes') {
                console.log('\n❌ Setup dibatalkan. Keys existing tidak diubah.');
                rl.close();
                return;
            }
        }

        // Collect user information
        console.log('\n📋 Informasi Pemilik Certificate:\n');
        
        const name = await question('Nama Lengkap: ') || 'User';
        const organization = await question('Nama Organisasi/Universitas: ') || 'Organization';
        const department = await question('Departemen/Fakultas: ') || 'Department';
        const city = await question('Kota: ') || 'Jakarta';
        const state = await question('Provinsi: ') || 'DKI Jakarta';
        const country = await question('Kode Negara (2 huruf, contoh: ID): ') || 'ID';
        const email = await question('Email: ') || 'user@example.com';

        console.log('\n🔐 Generating RSA Key Pair (2048-bit)...');
        
        // Generate RSA key pair
        const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: {
                type: 'spki',
                format: 'pem'
            },
            privateKeyEncoding: {
                type: 'pkcs8',
                format: 'pem'
            }
        });

        // Save legacy keys
        fs.writeFileSync('private_key.pem', privateKey);
        fs.writeFileSync('public_key.pem', publicKey);
        console.log('✓ Private key saved to: private_key.pem');
        console.log('✓ Public key saved to: public_key.pem');

        console.log('\n🔐 Generating X.509 Certificate...');
        
        // Generate X.509 certificate with node-forge
        const keys = forge.pki.rsa.generateKeyPair(2048);
        const cert = forge.pki.createCertificate();
        
        cert.publicKey = keys.publicKey;
        cert.serialNumber = '01' + Date.now();
        cert.validity.notBefore = new Date();
        cert.validity.notAfter = new Date();
        cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10);

        const attrs = [
            { name: 'commonName', value: name },
            { name: 'organizationName', value: organization },
            { name: 'organizationalUnitName', value: department },
            { name: 'localityName', value: city },
            { name: 'stateOrProvinceName', value: state },
            { name: 'countryName', value: country.toUpperCase().substring(0, 2) },
            { name: 'emailAddress', value: email }
        ];

        cert.setSubject(attrs);
        cert.setIssuer(attrs);

        cert.setExtensions([
            {
                name: 'basicConstraints',
                cA: true
            },
            {
                name: 'keyUsage',
                keyCertSign: true,
                digitalSignature: true,
                nonRepudiation: true,
                keyEncipherment: true,
                dataEncipherment: true
            },
            {
                name: 'extKeyUsage',
                serverAuth: true,
                clientAuth: true,
                codeSigning: true,
                emailProtection: true,
                timeStamping: true
            }
        ]);

        // Self-sign certificate
        cert.sign(keys.privateKey, forge.md.sha256.create());

        // Convert to PEM
        const certPem = forge.pki.certificateToPem(cert);
        const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
        const publicKeyPem = forge.pki.publicKeyToPem(keys.publicKey);

        fs.writeFileSync('certificate.pem', certPem);
        fs.writeFileSync('private_key_x509.pem', privateKeyPem);
        fs.writeFileSync('public_key_x509.pem', publicKeyPem);

        console.log('✓ Certificate saved to: certificate.pem');
        console.log('✓ X.509 Private key saved to: private_key_x509.pem');
        console.log('✓ X.509 Public key saved to: public_key_x509.pem');

        // Create configuration file
        console.log('\n📝 Creating configuration file...');
        
        const config = {
            owner: {
                name: name,
                organization: organization,
                department: department,
                city: city,
                state: state,
                country: country,
                email: email
            },
            keys: {
                privateKey: 'private_key.pem',
                publicKey: 'public_key.pem',
                certificate: 'certificate.pem',
                privateKeyX509: 'private_key_x509.pem',
                publicKeyX509: 'public_key_x509.pem'
            },
            server: {
                port: 3000,
                uploadSizeLimit: '50mb'
            },
            security: {
                algorithm: 'RSA',
                keySize: 2048,
                hashAlgorithm: 'SHA-256',
                certificateValidityYears: 10
            },
            setupDate: new Date().toISOString(),
            version: '1.0.0'
        };

        fs.writeFileSync('config.json', JSON.stringify(config, null, 2));
        console.log('✓ Configuration saved to: config.json');

        // Create .env file for deployment
        console.log('\n🌐 Creating .env file for deployment...');
        const envContent = `# TTD-7C Environment Configuration
NODE_ENV=production
PORT=3000
UPLOAD_SIZE_LIMIT=50mb

# Owner Information
OWNER_NAME="${name}"
OWNER_ORG="${organization}"
OWNER_EMAIL="${email}"

# Security
PRIVATE_KEY_PATH=private_key.pem
PUBLIC_KEY_PATH=public_key.pem
CERTIFICATE_PATH=certificate.pem
`;

        fs.writeFileSync('.env', envContent);
        console.log('✓ Environment file saved to: .env');

        // Create README for students
        console.log('\n📖 Creating deployment guide...');
        const readmeContent = `# TTD-7C - Deployment Guide

## Setup Selesai! ✓

Konfigurasi Anda:
- Nama: ${name}
- Organisasi: ${organization}
- Email: ${email}
- Certificate Valid: 10 tahun

## Files Generated:
\`\`\`
✓ private_key.pem          - Private key untuk signing
✓ public_key.pem           - Public key untuk verification
✓ certificate.pem          - X.509 Certificate
✓ private_key_x509.pem     - X.509 format private key
✓ public_key_x509.pem      - X.509 format public key
✓ config.json             - Application configuration
✓ .env                    - Environment variables
\`\`\`

## 🚀 Cara Menjalankan:

### Development Mode:
\`\`\`bash
npm install
node server.js
\`\`\`
Akses: http://localhost:3000

### Production Mode:
\`\`\`bash
npm install --production
NODE_ENV=production node server.js
\`\`\`

## 🌐 Deployment Options:

### 1. Deploy ke Heroku:
\`\`\`bash
# Install Heroku CLI
heroku create ttd-7c-app
git add .
git commit -m "Initial commit"
git push heroku main
\`\`\`

### 2. Deploy ke Vercel:
\`\`\`bash
npm install -g vercel
vercel
\`\`\`

### 3. Deploy ke VPS (Ubuntu):
\`\`\`bash
# Copy files ke server
scp -r * user@server:/var/www/ttd-7c/

# SSH ke server
ssh user@server

# Install dependencies
cd /var/www/ttd-7c
npm install --production

# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name ttd-7c
pm2 save
pm2 startup
\`\`\`

### 4. Deploy dengan Docker:
\`\`\`bash
docker build -t ttd-7c .
docker run -p 3000:3000 ttd-7c
\`\`\`

## 🔐 Security Notes:

⚠️  **IMPORTANT**: 
- **NEVER** commit private keys ke git repository!
- Add ke .gitignore: \`*.pem\`, \`.env\`, \`config.json\`
- Backup private keys di tempat yang aman
- Gunakan HTTPS di production
- Implement rate limiting
- Add authentication jika perlu

## 📚 Documentation:
- Main UI: http://localhost:3000
- Position Tool: http://localhost:3000/position-tool
- PDF Viewer: http://localhost:3000/pdf-viewer

## 🆘 Troubleshooting:
- Port sudah digunakan? Ubah PORT di .env
- Permission denied? Run dengan sudo (Linux/Mac)
- Module not found? Run \`npm install\` lagi

## 📧 Support:
Email: ${email}
`;

        fs.writeFileSync('DEPLOYMENT.md', readmeContent);
        console.log('✓ Deployment guide saved to: DEPLOYMENT.md');

        // Summary
        console.log('\n╔════════════════════════════════════════════════════════════╗');
        console.log('║              ✓ Setup Completed Successfully!               ║');
        console.log('╚════════════════════════════════════════════════════════════╝\n');

        console.log('📁 Files Created:');
        console.log('   ✓ private_key.pem');
        console.log('   ✓ public_key.pem');
        console.log('   ✓ certificate.pem');
        console.log('   ✓ private_key_x509.pem');
        console.log('   ✓ public_key_x509.pem');
        console.log('   ✓ config.json');
        console.log('   ✓ .env');
        console.log('   ✓ DEPLOYMENT.md\n');

        console.log('🎓 Untuk Mahasiswa:');
        console.log('   1. Backup semua file *.pem ke tempat aman');
        console.log('   2. Jangan share private_key.pem ke siapapun!');
        console.log('   3. Read DEPLOYMENT.md untuk deployment guide');
        console.log('   4. Run: node server.js untuk start server\n');

        console.log('📖 Next Steps:');
        console.log('   1. npm install');
        console.log('   2. node server.js');
        console.log('   3. Open http://localhost:3000\n');

        console.log('✨ Happy Signing! ✨\n');

    } catch (error) {
        console.error('\n❌ Error during setup:', error.message);
    } finally {
        rl.close();
    }
}

// Run setup wizard
setupWizard();

