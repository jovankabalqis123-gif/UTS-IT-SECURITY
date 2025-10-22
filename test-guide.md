# Panduan Testing TTD-7C PDF Digital Signature System

## 🧪 Langkah-Langkah Testing

### 1. Persiapan
```bash
# Pastikan server berjalan
node server.js

# Buka browser: http://localhost:3000
```

### 2. Testing PDF Signing dengan Smart Positioning

#### Test Case 1: Dosen PA (Muhamad Nur Gunawan)
1. Upload `sample-krs.pdf`
2. Isi form:
   - **Nama**: `Muhamad Nur Gunawan`
   - **Alasan**: `Persetujuan KRS Mahasiswa`
   - **Lokasi**: `Jakarta, Indonesia`
   - **Area**: `Auto-detect berdasarkan nama` (akan otomatis ke area tengah)
   - **Kode**: `QR Code (Kotak)`
3. Klik "Tanda Tangani PDF"
4. Download dan buka PDF hasil → QR code akan muncul **di atas nama Muhamad Nur Gunawan**

#### Test Case 2: Ketua Program Studi
1. Upload `sample-krs.pdf`
2. Isi form:
   - **Nama**: `Dr. Qurrotul Aini`
   - **Alasan**: `Approval KRS`
   - **Lokasi**: `Jakarta`
   - **Area**: `Auto-detect` (otomatis ke kiri)
   - **Kode**: `Barcode (Horizontal)`
3. Tanda tangani → Barcode muncul di area kiri (di atas nama Dr. Qurrotul Aini)

#### Test Case 3: Mahasiswa
1. Upload `sample-krs.pdf`
2. Isi form:
   - **Nama**: `Muhammad Gilang Ramadhan`
   - **Alasan**: `Persetujuan KRS`
   - **Lokasi**: `Jakarta`
   - **Area**: `Auto-detect` (otomatis ke kanan)
   - **Kode**: `QR Code`
3. Tanda tangani → QR code muncul di area kanan (di atas nama mahasiswa)

#### Test Case 4: Manual Area Selection
1. Upload `sample-krs.pdf`
2. Isi form dengan nama apapun
3. **Area**: Pilih manual `Dosen PA (Tengah)`
4. **Kode**: `Barcode`
5. Tanda tangani → Code muncul di area yang dipilih secara manual

### 3. Testing Verification

#### PDF File Verification
1. Masukkan nama file PDF yang sudah ditandatangani
2. Klik "Verifikasi PDF"
3. Lihat hasil: status valid/invalid, detail signature, posisi code

#### QR Code/Barcode Verification
1. Scan QR code atau barcode dari PDF dengan aplikasi scanner
2. Copy data yang didapat
3. Paste di area "Data QR Code"
4. Klik "Verifikasi QR Code"
5. Sistem akan mencocokkan dengan database signature

### 4. Testing Edge Cases

#### Test Positioning Accuracy
- Upload PDF dengan layout berbeda
- Coba berbagai kombinasi nama dan area
- Verifikasi code tidak menimpa teks existing

#### Test Code Types
- Bandingkan hasil QR Code vs Barcode
- Test ukuran dan posisi yang berbeda
- Verifikasi readability code

#### Test Auto-Detection
- Coba nama parsial (misal: "Gunawan" saja)
- Test case-insensitive detection
- Verifikasi fallback ke default area

### 5. Expected Results

#### ✅ Yang Harus Berhasil:
- Code (QR/Barcode) muncul **DI ATAS** nama penandatangan
- Tidak ada tumpang tindih dengan teks existing
- Auto-detection bekerja berdasarkan nama
- Manual selection override auto-detection
- Verification berjalan dengan akurat
- PDF metadata tersimpan lengkap

#### 📍 Positioning Results:
```
Signature Areas:
┌─────────────────┬─────────────────┬─────────────────┐
│   Area Kiri     │   Area Tengah   │   Area Kanan    │
│ Ketua/Sekretaris│    Dosen PA     │   Mahasiswa     │
│                 │                 │                 │
│   [QR/Barcode]  │   [QR/Barcode]  │   [QR/Barcode]  │
│   Tgl: xx/xx    │   Tgl: xx/xx    │   Tgl: xx/xx    │
│   ID: xxxxx     │   ID: xxxxx     │   ID: xxxxx     │
│                 │                 │                 │
│ Dr. Qurrotul... │ M. Nur Gunawan  │ M. Gilang...    │
│ NIP.1973...     │ NIP.1979...     │ NIM.1119...     │
└─────────────────┴─────────────────┴─────────────────┘
```

### 6. Troubleshooting

#### Code Tidak Muncul di Posisi Yang Tepat
- Check positioning values di metadata
- Verifikasi PDF dimensions dan layout
- Adjust koordinat di server.js jika perlu

#### Auto-Detection Tidak Bekerja
- Pastikan nama mengandung keywords yang benar
- Check case-insensitive matching
- Use manual selection sebagai backup

#### Verification Gagal
- Pastikan scan QR/barcode akurat
- Check JSON format data
- Verifikasi signature ID match

## 📊 Performance Metrics

Sistem harus mampu:
- Upload PDF < 50MB dalam 5 detik
- Generate signature + code < 3 detik
- Verification response < 1 detik
- Support concurrent users (minimal 10)

## 🔐 Security Validation

- RSA 2048-bit signature integrity
- SHA-256 hash verification
- X.509 certificate validation
- Tamper detection via hash comparison
- Non-repudiation dengan timestamp

Selamat testing! 🚀
