# TTD-7C: PDF Digital Signature System

Sistem tanda tangan digital untuk file PDF yang dikembangkan dengan Node.js. Project ini memungkinkan pengguna untuk menandatangani PDF secara digital dan memverifikasi keaslian tanda tangan tersebut.

## 🚀 Fitur Utama

### PDF Digital Signature
- ✅ Upload file PDF
- ✅ Tanda tangan digital dengan informasi penandatangan
- ✅ Visual signature dengan QR Code atau Barcode
- ✅ Smart positioning di area signature yang tepat (di atas nama penandatangan)
- ✅ Auto-detect signature area berdasarkan nama atau manual selection
- ✅ Download PDF yang sudah ditandatangani
- ✅ Verifikasi integritas dan keaslian dokumen
- ✅ QR code/Barcode verification untuk verifikasi cepat

### Text Digital Signature (Legacy)
- ✅ Tanda tangan digital untuk teks
- ✅ Verifikasi tanda tangan teks

## 📋 Prerequisites

- Node.js (versi 14 atau lebih baru)
- npm

## 🛠️ Instalasi

### Quick Start (Recommended)

```bash
# 1. Clone atau download project
git clone <repository-url>
cd node-ttd-7c

# 2. Install dependencies
npm install

# 3. Run setup wizard untuk generate keys
npm run setup
# Atau: node setup-wizard.js

# 4. Start server
npm start
# Atau Windows: start.bat
# Atau Linux/Mac: ./start.sh
```

### Manual Setup

1. Clone atau download project ini
2. Install dependencies:
   ```bash
   npm install
   ```

3. Generate keys dan certificate (pilih salah satu):
   ```bash
   # Metode 1: Setup Wizard (Recommended)
   node setup-wizard.js
   
   # Metode 2: Generate certificate saja
   node generate-certificate.js
   ```

4. (Opsional) Generate sample PDF untuk testing:
   ```bash
   npm run create-sample
   ```

5. Jalankan server:
   ```bash
   npm start
   ```

6. Buka browser dan akses: `http://localhost:3000`

## 📁 Struktur Project

```
node-ttd-7c/
├── server.js               # Server utama dengan API endpoints
├── index.html              # Frontend interface dengan QR code support
├── generate-certificate.js # Script untuk generate X.509 certificates
├── create-sample-pdf.js    # Script untuk generate sample PDF testing
├── package.json            # Dependencies
├── README.md              # Dokumentasi lengkap
├── uploads/                # Folder untuk PDF yang diupload
├── signed_pdfs/           # Folder untuk PDF yang sudah ditandatangani + metadata
├── sample-krs.pdf         # Sample PDF untuk testing (generated)
├── certificate.pem        # X.509 Certificate (generated)
├── private_key_x509.pem   # Private key (generated)
├── public_key_x509.pem    # Public key (generated)
├── private_key.pem        # Private key untuk legacy text signing
└── public_key.pem         # Public key untuk legacy text signing
```

## 🔧 API Endpoints

### PDF Signing Endpoints

#### `POST /upload-pdf`
Upload file PDF yang akan ditandatangani.
- **Content-Type**: `multipart/form-data`
- **Body**: File PDF dengan key `pdf`
- **Response**: 
  ```json
  {
    "message": "PDF uploaded successfully",
    "filename": "generated-filename.pdf",
    "originalname": "original-name.pdf",
    "path": "uploads/generated-filename.pdf"
  }
  ```

#### `POST /sign-pdf`
Tanda tangani PDF yang sudah diupload.
- **Content-Type**: `application/json`
- **Body**:
  ```json
  {
    "filename": "uploaded-filename.pdf",
    "signerName": "Nama Penandatangan",
    "reason": "Alasan penandatanganan",
    "location": "Lokasi penandatanganan"
  }
  ```
- **Response**:
  ```json
  {
    "message": "PDF signed successfully",
    "signedFilename": "signed-filename.pdf",
    "downloadUrl": "/signed_pdfs/signed-filename.pdf",
    "signatureInfo": { ... }
  }
  ```

#### `POST /verify-pdf`
Verifikasi tanda tangan PDF.
- **Content-Type**: `application/json`
- **Body**:
  ```json
  {
    "filename": "signed-filename.pdf"
  }
  ```
- **Response**:
  ```json
  {
    "filename": "signed-filename.pdf",
    "isValid": true,
    "signatureValid": true,
    "integrityValid": true,
    "signatureInfo": { ... },
    "message": "Status message"
  }
  ```

#### `POST /verify-qr`
Verifikasi QR code dari PDF yang ditandatangani.
- **Content-Type**: `application/json`
- **Body**:
  ```json
  {
    "qrData": "{\"id\":\"uuid\",\"signer\":\"Name\",\"timestamp\":\"ISO date\",\"document\":\"filename\"}"
  }
  ```
- **Response**:
  ```json
  {
    "isValid": true,
    "signatureInfo": { ... },
    "qrCodeInfo": { ... },
    "message": "Status message"
  }
  ```

### Legacy Text Signing Endpoints

#### `POST /sign`
Tanda tangani teks.
- **Body**: `{"data": "text to sign"}`

#### `POST /verify`
Verifikasi tanda tangan teks.
- **Body**: `{"data": "signed text", "signature": "signature string"}`

## 🔐 Keamanan

- Menggunakan RSA 2048-bit key pair
- SHA-256 hashing algorithm
- X.509 certificate untuk identity verification
- Digital signature dengan non-repudiation

## 💡 Cara Penggunaan

### Menandatangani PDF

1. Pilih file PDF dengan tombol "Pilih File PDF"
2. Klik "Upload PDF"
3. Isi informasi penandatangan (nama wajib diisi)
4. Klik "🖊️ Tanda Tangani PDF"
5. Download PDF yang sudah ditandatangani

### Verifikasi PDF

1. Masukkan nama file PDF yang sudah ditandatangani
2. Klik "Verifikasi PDF"
3. Lihat hasil verifikasi dengan detail informasi

## 🧪 Testing

Untuk testing, Anda bisa:

1. Upload file PDF sample
2. Tanda tangani dengan informasi dummy
3. Verifikasi hasilnya
4. Coba modifikasi PDF manual dan verifikasi lagi untuk melihat detection

## 🔧 Development

### Dependencies Utama

- `express`: Web framework
- `pdf-lib`: PDF manipulation dan editing
- `multer`: File upload handling
- `node-forge`: X.509 certificate generation
- `qrcode`: QR code generation untuk signature verification
- `jsbarcode`: Barcode generation library
- `canvas`: Canvas support untuk barcode rendering
- `uuid`: Unique ID generation
- `crypto`: Node.js built-in cryptographic functions

### Regenerate Keys/Certificates

Jika perlu generate ulang keys dan certificates:

```bash
node generate-certificate.js
```

## 🚨 Catatan Keamanan

- Keys dan certificates yang di-generate adalah untuk development/demo
- Untuk production, gunakan certificate dari Certificate Authority terpercaya
- Simpan private key dengan aman
- Jangan commit private key ke version control

## 🐛 Troubleshooting

### PDF Upload Error
- Pastikan file berformat PDF
- Check ukuran file (max 50MB)
- Pastikan folder `uploads/` ada dan writable

### Signature Verification Failed
- Pastikan file belum dimodifikasi setelah ditandatangani
- Check apakah file .sig metadata masih ada
- Pastikan menggunakan nama file yang tepat

### Server Error
- Check apakah semua dependencies sudah terinstall
- Pastikan port 3000 tidak digunakan aplikasi lain
- Check apakah certificate files sudah di-generate

## 📄 License

Project ini dikembangkan untuk keperluan pembelajaran dan demo. Silakan digunakan dan dikembangkan lebih lanjut sesuai kebutuhan.

## 🤝 Contributing

Silakan buat pull request atau issue untuk improvement dan bug fixes.
