# 🎯 PDF Positioning Tool - User Guide

## 🚀 Cara Menggunakan PDF Viewer untuk Positioning Akurat

### 1. Akses Tool
```
1. Start server: node server.js
2. Buka browser: file:///C:/node-ttd-7c/pdf-viewer.html
   (atau double-click pdf-viewer.html)
```

### 2. Workflow Lengkap

#### Step 1: Load PDF
1. **Click "Choose File"** → Pilih `sample-krs.pdf` 
2. **Click "Load PDF"** → PDF akan tampil di canvas

#### Step 2: Set Positioning Mode
1. **Click "Add Barcode Position"** untuk barcode mode
2. **Atau "Add QR Code Position"** untuk QR mode  
3. Button akan menjadi hijau (active)

#### Step 3: Position Code
**Metode A - Click Manual:**
- Click langsung pada PDF di area yang diinginkan
- Marker merah/hijau akan muncul

**Metode B - Quick Position:**
- Click "Dosen PA (Tengah)" untuk posisi otomatis

#### Step 4: Fine-tuning
- **Drag marker** untuk adjustment
- Real-time coordinates ditampilkan di sidebar

#### Step 5: Test Signature
1. Fill form di sidebar:
   - **Signer Name**: "Muhamad Nur Gunawan"  
   - **Area**: "Dosen PA"
   - **Code Type**: "Barcode"
2. **Click "Test Sign"** → PDF akan di-upload dan di-sign dengan posisi custom
3. **Download** hasil untuk melihat positioning

### 3. Export & Implementation

#### Export Coordinates
```javascript
// Click "Export Coordinates" → Copy ke clipboard
{
  "pdf_dimensions": {
    "width": 842,
    "height": 595
  },
  "positions": {
    "barcode": {
      "x": 297,
      "y": 135
    }
  }
}
```

#### Update Server Code
```javascript
// Update server.js dengan koordinat yang tepat:
const signatureAreas = [
    { title: 'Ketua/Sekretaris', x: 162, y: 135 },
    { title: 'Dosen PA', x: 297, y: 135 },     // ← Update dengan nilai exact
    { title: 'Mahasiswa', x: 582, y: 135 }
];
```

## 🔧 Troubleshooting

### Problem: PDF tidak load
- **Solution**: Pastikan file PDF tidak corrupt
- Try dengan PDF lain

### Problem: Marker tidak muncul saat click
- **Solution**: Pastikan mode barcode/QR sudah active (button hijau)
- Click area yang tidak di tepi PDF

### Problem: Test signature gagal  
- **Solution**: Pastikan server utama running di port 3000
- Check console untuk error messages

### Problem: Positioning tidak akurat
- **Solution**: 
  1. Zoom browser ke 100%
  2. Clear cache browser  
  3. Reload PDF viewer

## 🎯 Tips untuk Positioning Akurat

### 1. Coordinate System
```
PDF Coordinate System:
┌─────────────────► X (horizontal)
│
│  (0,0) = bottom-left corner
│  Y increases upward ↑
│  X increases rightward →
▼
Y (vertical)
```

### 2. Target Areas untuk KRS
```
Berdasarkan layout sample-krs.pdf:

Left Box (Ketua):    X: ~162, Y: ~135
Middle Box (Dosen):  X: ~297, Y: ~135  
Right Box (Mahasiswa): X: ~582, Y: ~135

Y = 135 berarti ~35px di atas nama (Y=100)
```

### 3. Fine-tuning Strategy
1. **Start dengan quick position** (Dosen PA button)
2. **Drag marker** sedikit untuk adjustment
3. **Test signature** untuk melihat hasil
4. **Iterasi** sampai perfect

### 4. Visual Reference
```
Target Result:
┌─────────────────┐
│                 │
│   [BARCODE]     │  ← Y: 135
│   Digital Sig   │  
│   17/10/2025    │  
│                 │
│ M. Nur Gunawan  │  ← Y: ~100 (existing text)
│ NIP.1979...     │  
└─────────────────┘
```

## 🚀 Advanced Usage

### Multi-Document Testing
1. Test dengan berbagai PDF layout
2. Export coordinates untuk masing-masing
3. Buat mapping layout → coordinates

### Custom Positioning API
```javascript
// Setelah dapat koordinat exact, gunakan:
POST /sign-pdf-custom
{
    "filename": "uploaded-file.pdf",
    "customX": 297,
    "customY": 135,
    "codeType": "barcode"
}
```

### Integration Workflow
1. **Dev Phase**: Use PDF viewer untuk find exact coordinates
2. **Production**: Update signatureAreas di server.js  
3. **Testing**: Verify dengan multiple documents
4. **Deploy**: System akan auto-position dengan koordinat yang tepat

**Hasil Akhir**: Barcode/QR code akan muncul tepat di area yang diinginkan tanpa menimpa teks existing! 🎯
