# 🎯 Panduan Fine-Tuning Positioning Barcode/QR Code

## 📏 Koordinat Yang Sudah Diperbaiki

### Posisi X (Horizontal):
```
Berdasarkan analisa gambar PDF:
┌─────────────────┬─────────────────┬─────────────────┐
│   Area Kiri     │   Area Tengah   │   Area Kanan    │
│     X: 162      │     X: 297      │     X: 582      │
│ Ketua/Sekretaris│    Dosen PA     │   Mahasiswa     │
└─────────────────┴─────────────────┴─────────────────┘
```

### Posisi Y (Vertikal):
- **Current**: Y = 135 (di atas nama)
- **Nama area**: sekitar Y = 90-100
- **Spacing**: 35-45 pixel di atas nama

## 🧪 Testing Steps untuk Positioning

### 1. Upload dan Debug
```bash
# 1. Buka: http://localhost:3000
# 2. Upload sample-krs.pdf
# 3. Klik "Debug Position Info" untuk melihat koordinat PDF
```

### 2. Test Dosen PA Positioning
```
Nama: Muhamad Nur Gunawan
Area: Auto-detect (atau manual "Dosen PA (Tengah)")
Kode: Barcode
Expected: Barcode muncul di X=297, Y=135 (tepat di atas nama)
```

### 3. Hasil Yang Diharapkan
```
Layout signature area tengah:
┌─────────────────┐
│                 │
│   [BARCODE]     │  ← Y: 135
│   Digital Sig   │  ← Y: 115-120
│   Date/Time     │
│   ID: xxxx...   │  ← Y: 95-100
│                 │
│ M. Nur Gunawan  │  ← Y: 90 (existing text)
│ NIP.1979...     │
└─────────────────┘
```

## 🔧 Fine-Tuning Manual

### Jika barcode masih terlalu jauh:

1. **Edit server.js line ~196:**
```javascript
const codeY = 125; // Lebih dekat ke nama (dari 135)
```

2. **Jika terlalu dekat:**
```javascript
const codeY = 145; // Lebih jauh dari nama (dari 135)
```

### Adjustment berdasarkan posisi:
- **Terlalu tinggi** (jauh dari nama): kurangi nilai Y
- **Terlalu rendah** (dekat/menimpa nama): tambah nilai Y
- **Terlalu kiri**: tambah nilai X 
- **Terlalu kanan**: kurangi nilai X

## 📐 Koordinat Reference

### PDF Coordinate System:
- **Origin**: Bottom-left corner (0,0)
- **X-axis**: Left to right →
- **Y-axis**: Bottom to top ↑

### Signature Box Layout (estimated):
```
PDF Width: ~842px (A4)
Box Width: ~280px each
Box Heights: ~120px

Left Box:   X: 45-325   (center: 162)
Middle Box: X: 325-605  (center: 297) 
Right Box:  X: 605-885  (center: 582)

Name area Y: ~90-100
Code area Y: ~135 (35px above name)
```

## 🎛️ Debug Tools

### 1. Debug Position Button
- Upload PDF → Click "Debug Position Info"
- Shows PDF dimensions, current coordinates
- Provides positioning suggestions

### 2. Test Different Names
```javascript
// Auto-detection keywords:
"gunawan" || "nur" → Area tengah (Dosen PA)
"qurrotul" || "aini" → Area kiri (Ketua)  
"muhammad" && "gilang" → Area kanan (Mahasiswa)
```

### 3. Manual Override
- Dropdown "Area Tanda Tangan"
- Pilih manual area jika auto-detect tidak akurat

## 🚨 Troubleshooting

### Problem: Barcode tidak di tengah area
**Solution**: Adjust X coordinate di signatureAreas array

### Problem: Barcode menimpa nama
**Solution**: Increase Y value (move barcode up)

### Problem: Barcode terlalu jauh dari nama  
**Solution**: Decrease Y value (move barcode down)

### Problem: Auto-detection salah area
**Solution**: Use manual area selection dropdown

## 📊 Testing Matrix

| Test Case | Name | Expected Area | X Coord | Y Coord | Status |
|-----------|------|---------------|---------|---------|--------|
| 1 | Muhamad Nur Gunawan | Tengah | 297 | 135 | ✅ Fixed |
| 2 | Dr. Qurrotul Aini | Kiri | 162 | 135 | ⚠️ Test |
| 3 | Muhammad Gilang | Kanan | 582 | 135 | ⚠️ Test |
| 4 | Manual Override | Any | Custom | 135 | ⚠️ Test |

## 🎯 Expected Final Result

Setelah penyesuaian, barcode/QR code harus:
- ✅ Berada tepat di atas nama penandatangan
- ✅ Tidak menimpa teks existing  
- ✅ Terpusat dalam area signature box
- ✅ Readable dan tidak terpotong
- ✅ Konsisten untuk semua area (kiri/tengah/kanan)

**Target**: Barcode di area Dosen PA (tengah) muncul tepat di atas "Muhamad Nur Gunawan MBA" dengan jarak yang sesuai.
