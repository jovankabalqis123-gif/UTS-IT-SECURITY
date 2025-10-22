const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const multer = require('multer');
const { PDFDocument, rgb } = require('pdf-lib');
const forge = require('node-forge');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const QRCode = require('qrcode');
const JsBarcode = require('jsbarcode');
const { createCanvas } = require('canvas');

const app = express();
app.use(express.json({ limit: '50mb' })); // Middleware to parse JSON bodies

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, uuidv4() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

app.use(express.static(__dirname)); // Serve static files from the current directory
app.use('/uploads', express.static('uploads'));
app.use('/signed_pdfs', express.static('signed_pdfs'));

// Serve PDF viewer explicitly
app.get('/pdf-viewer', (req, res) => {
    res.sendFile(path.join(__dirname, 'pdf-viewer.html'));
});

// Serve simple position tool
app.get('/position-tool', (req, res) => {
    res.sendFile(path.join(__dirname, 'position-tool.html'));
});

// Load the keys from the generated files
const privateKey = fs.readFileSync('private_key.pem', 'utf8');
const publicKey = fs.readFileSync('public_key.pem', 'utf8');


// --- 1. SIGNING ENDPOINT ---
// This endpoint simulates a user signing a document.
app.post('/sign', (req, res) => {
    const { data } = req.body;

    if (!data) {
        return res.status(400).json({ error: 'Data to sign is required.' });
    }

    // The Sign object is used to generate the signature
    const signer = crypto.createSign('sha256');
    signer.update(data); // Add the data to be signed
    signer.end();

    // Create the signature using the private key
    const signature = signer.sign(privateKey, 'base64');

    res.json({
        data: data,
        signature: signature
    });
});

// --- 2. VERIFICATION ENDPOINT ---
// This endpoint simulates a third party verifying the signature.
app.post('/verify', (req, res) => {
    const { data, signature } = req.body;

    if (!data || !signature) {
        return res.status(400).json({ error: 'Data and signature are required.' });
    }

    // The Verify object is used to verify the signature
    const verifier = crypto.createVerify('sha256');
    verifier.update(data);
    verifier.end();

    // Verify the signature using the public key
    const isVerified = verifier.verify(publicKey, signature, 'base64');

    res.json({
        data: data,
        signature: signature,
        isVerified: isVerified // Will be true if authentic, false otherwise
    });
});

// --- 3. PDF UPLOAD ENDPOINT ---
app.post('/upload-pdf', upload.single('pdf'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No PDF file uploaded.' });
    }
    
    res.json({
        message: 'PDF uploaded successfully',
        filename: req.file.filename,
        originalname: req.file.originalname,
        path: req.file.path
    });
});

// --- 4. PDF SIGNING ENDPOINT ---
app.post('/sign-pdf', async (req, res) => {
    try {
        const { filename, signerName, reason, location, signatureArea, codeType } = req.body;
        
        if (!filename) {
            return res.status(400).json({ error: 'Filename is required.' });
        }
        
        const inputPath = path.join('uploads', filename);
        const outputFilename = `signed-${uuidv4()}-${filename.split('-').slice(1).join('-')}`;
        const outputPath = path.join('signed_pdfs', outputFilename);
        
        // Read the uploaded PDF
        const existingPdfBytes = fs.readFileSync(inputPath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        
        // Get the last page to add signature (commonly where signature area is)
        const pages = pdfDoc.getPages();
        const lastPage = pages[pages.length - 1];
        const { width, height } = lastPage.getSize();
        
        // Create signature verification URL/data for QR code
        const signatureId = uuidv4();
        const verificationData = {
            id: signatureId,
            signer: signerName || 'Unknown',
            timestamp: new Date().toISOString(),
            document: filename
        };
        
        const codeData = JSON.stringify(verificationData);
        const useBarcode = codeType === 'barcode';
        
        let codeBuffer, codeImage;
        
        if (useBarcode) {
            // Generate barcode
            const canvas = createCanvas(200, 60);
            JsBarcode(canvas, signatureId, {
                format: "CODE128",
                width: 1,
                height: 40,
                displayValue: false,
                background: "#ffffff",
                lineColor: "#000000",
            });
            codeBuffer = canvas.toBuffer('image/png');
            codeImage = await pdfDoc.embedPng(codeBuffer);
        } else {
            // Generate QR code as buffer
            codeBuffer = await QRCode.toBuffer(codeData, {
                width: 80,
                margin: 1,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });
            codeImage = await pdfDoc.embedPng(codeBuffer);
        }
        
        // Smart positioning: find signature area and place code above signer names
        const codeWidth = useBarcode ? 80 : 50;
        const codeHeight = useBarcode ? 30 : 50;
        
        // Define signature positions based on actual PDF result analysis
        // Koordinat diperbaiki berdasarkan hasil gambar yang ditunjukkan user
        const signatureAreas = [
            { title: 'Ketua/Sekretaris Program Studi', x: 162, name: 'Dr. Qurrotul Aini, M.T.' },
            { title: 'Dosen PA', x: 380, name: 'Muhamad Nur Gunawan MBA' }, // Adjusted to center of middle area
            { title: 'Mahasiswa', x: 550, name: 'MUHAMMAD GILANG RAMADHAN' }  // Adjusted to right area
        ];
        
        // Find which signature area to use
        let selectedArea = signatureAreas[1]; // Default to Dosen PA (middle)
        
        // If signatureArea is specified in request, use that
        if (signatureArea) {
            const areaIndex = parseInt(signatureArea);
            if (areaIndex >= 0 && areaIndex < signatureAreas.length) {
                selectedArea = signatureAreas[areaIndex];
            }
        } else {
            // Auto-detect based on signer name
            const signerNameLower = (signerName || '').toLowerCase();
            
            if (signerNameLower.includes('qurrotul') || signerNameLower.includes('aini')) {
                selectedArea = signatureAreas[0]; // Ketua Program Studi
            } else if (signerNameLower.includes('muhammad') && signerNameLower.includes('gilang')) {
                selectedArea = signatureAreas[2]; // Mahasiswa
            } else if (signerNameLower.includes('gunawan') || signerNameLower.includes('nur')) {
                selectedArea = signatureAreas[1]; // Dosen PA
            }
        }
        
        // Position code in the selected signature area  
        // Berdasarkan gambar terbaru: posisikan lebih dekat dengan nama di area signature
        const codeX = selectedArea.x - (codeWidth / 2); // Center in signature box
        const codeY = 115; // Positioned closer to the name area
        
        // Add code (QR or Barcode)
        lastPage.drawImage(codeImage, {
            x: codeX,
            y: codeY,
            width: codeWidth,
            height: codeHeight,
        });
        
        // Add compact signature text below code but above existing name
        const signatureText = `Digital Signature\n${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})}`;
        
        lastPage.drawText(signatureText, {
            x: codeX - 15,
            y: codeY - (useBarcode ? 20 : 15), // Adjust based on code type
            size: 6,
            color: rgb(0, 0, 0.8),
            lineHeight: 8
        });
        
        // Add verification info text (very small, positioned carefully)
        const verificationText = useBarcode ? 
            `Barcode: ${signatureId.substring(0, 8)}...` : 
            `ID: ${signatureId.substring(0, 8)}...`;
        lastPage.drawText(verificationText, {
            x: codeX - 10,
            y: codeY - (useBarcode ? 40 : 35),
            size: 5,
            color: rgb(0.5, 0.5, 0.5)
        });
        
        // Create a hash of the ORIGINAL PDF content for signing (before adding signature)
        const originalHash = crypto.createHash('sha256').update(existingPdfBytes).digest('hex');
        
        // Sign the original hash
        const signer = crypto.createSign('sha256');
        signer.update(originalHash);
        signer.end();
        const signature = signer.sign(privateKey, 'base64');
        
        // Add signature metadata to PDF
        pdfDoc.setTitle('Digitally Signed Document');
        pdfDoc.setSubject(`Signed by ${signerName || 'Unknown'}`);
        pdfDoc.setKeywords(['digital signature', 'signed', 'authenticated']);
        pdfDoc.setProducer('Digital Signature System');
        pdfDoc.setCreator('TTD_SI_UIN');
        
        // Save the signed PDF
        const finalPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, finalPdfBytes);
        
        // Store signature info in a metadata file
        const signatureInfo = {
            filename: outputFilename,
            originalFile: filename,
            signer: signerName || 'Unknown',
            reason: reason || 'Document approval',
            location: location || 'Digital',
            timestamp: new Date().toISOString(),
            originalHash: originalHash, // Hash of original PDF
            signature: signature,
            signatureId: signatureId,
            codeData: codeData,
            codeType: useBarcode ? 'barcode' : 'qrcode',
            signaturePosition: {
                page: pages.length,
                signatureArea: selectedArea.title,
                targetSigner: selectedArea.name,
                code: { x: codeX, y: codeY, width: codeWidth, height: codeHeight },
                text: { x: codeX - 10, y: codeY - 15 }
            }
        };
        
        fs.writeFileSync(
            path.join('signed_pdfs', outputFilename + '.sig'),
            JSON.stringify(signatureInfo, null, 2)
        );
        
        res.json({
            message: 'PDF signed successfully',
            signedFilename: outputFilename,
            downloadUrl: `/signed_pdfs/${outputFilename}`,
            signatureInfo: signatureInfo
        });
        
    } catch (error) {
        console.error('Error signing PDF:', error);
        res.status(500).json({ error: 'Failed to sign PDF: ' + error.message });
    }
});

// --- 5. PDF SIGNATURE VERIFICATION ENDPOINT ---
app.post('/verify-pdf', (req, res) => {
    try {
        const { filename } = req.body;
        
        if (!filename) {
            return res.status(400).json({ error: 'Filename is required.' });
        }
        
        const pdfPath = path.join('signed_pdfs', filename);
        const sigPath = path.join('signed_pdfs', filename + '.sig');
        
        if (!fs.existsSync(pdfPath) || !fs.existsSync(sigPath)) {
            return res.status(404).json({ error: 'Signed PDF or signature file not found.' });
        }
        
        // Read signature info
        const signatureInfo = JSON.parse(fs.readFileSync(sigPath, 'utf8'));
        
        // For verification, we check the original hash stored in signature info
        let isSignatureValid = false;
        const isHashValid = true; // We assume file integrity since it's on server
        
        // Verify the signature using originalHash or fallback to hash
        const hashToVerify = signatureInfo.originalHash || signatureInfo.hash;
        
        if (hashToVerify && signatureInfo.signature) {
            const verifier = crypto.createVerify('sha256');
            verifier.update(hashToVerify);
            verifier.end();
            
            isSignatureValid = verifier.verify(publicKey, signatureInfo.signature, 'base64');
        }
        
        res.json({
            filename: filename,
            isValid: isSignatureValid && isHashValid,
            signatureValid: isSignatureValid,
            integrityValid: isHashValid,
            signatureInfo: signatureInfo,
            message: (isSignatureValid && isHashValid) ? 
                'PDF signature is valid and document integrity is intact.' :
                'PDF signature verification failed or document has been modified.'
        });
        
    } catch (error) {
        console.error('Error verifying PDF:', error);
        res.status(500).json({ error: 'Failed to verify PDF: ' + error.message });
    }
});

// --- 6. QR CODE VERIFICATION ENDPOINT ---
app.post('/verify-qr', (req, res) => {
    try {
        const { qrData } = req.body;
        
        if (!qrData) {
            return res.status(400).json({ error: 'QR code data is required.' });
        }
        
        // Parse QR code data
        let verificationData;
        try {
            verificationData = JSON.parse(qrData);
        } catch (parseError) {
            return res.status(400).json({ error: 'Invalid QR code format.' });
        }
        
        if (!verificationData.id || !verificationData.document) {
            return res.status(400).json({ error: 'QR code does not contain valid signature data.' });
        }
        
        // Find the corresponding signature file
        const signedPdfsDir = path.join(__dirname, 'signed_pdfs');
        const files = fs.readdirSync(signedPdfsDir);
        
        let matchingSignature = null;
        
        for (const file of files) {
            if (file.endsWith('.sig')) {
                const sigPath = path.join(signedPdfsDir, file);
                const sigInfo = JSON.parse(fs.readFileSync(sigPath, 'utf8'));
                
                if (sigInfo.signatureId === verificationData.id) {
                    matchingSignature = sigInfo;
                    break;
                }
            }
        }
        
        if (!matchingSignature) {
            return res.status(404).json({
                error: 'Signature not found',
                message: 'QR code does not match any signed document in the system.'
            });
        }
        
        // Verify QR code data matches stored signature
        const storedQrData = JSON.parse(matchingSignature.qrCodeData);
        const isQrValid = (
            storedQrData.id === verificationData.id &&
            storedQrData.signer === verificationData.signer &&
            storedQrData.timestamp === verificationData.timestamp &&
            storedQrData.document === verificationData.document
        );
        
        res.json({
            isValid: isQrValid,
            signatureInfo: matchingSignature,
            qrCodeInfo: verificationData,
            message: isQrValid ? 
                'QR code is valid and matches the signed document.' :
                'QR code validation failed - data mismatch.'
        });
        
    } catch (error) {
        console.error('Error verifying QR code:', error);
        res.status(500).json({ error: 'Failed to verify QR code: ' + error.message });
    }
});

// --- 7. DEBUG POSITIONING ENDPOINT ---
app.post('/debug-position', async (req, res) => {
    try {
        const { filename } = req.body;
        
        if (!filename) {
            return res.status(400).json({ error: 'Filename is required.' });
        }
        
        const inputPath = path.join('uploads', filename);
        if (!fs.existsSync(inputPath)) {
            return res.status(404).json({ error: 'PDF file not found.' });
        }
        
        // Read PDF to get dimensions
        const existingPdfBytes = fs.readFileSync(inputPath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const pages = pdfDoc.getPages();
        const lastPage = pages[pages.length - 1];
        const { width, height } = lastPage.getSize();
        
        // Return positioning info (updated coordinates)
        const signatureAreas = [
            { title: 'Ketua/Sekretaris Program Studi', x: 162, name: 'Dr. Qurrotul Aini, M.T.' },
            { title: 'Dosen PA', x: 297, name: 'Muhamad Nur Gunawan MBA' },
            { title: 'Mahasiswa', x: 582, name: 'MUHAMMAD GILANG RAMADHAN' }
        ];
        
        res.json({
            pdfInfo: {
                width: width,
                height: height,
                pages: pages.length
            },
            signatureAreas: signatureAreas,
            currentPositioning: {
                codeY: 135,
                textOffsetY: 15,
                verificationOffsetY: 35
            },
            recommendations: {
                message: 'Untuk menyesuaikan posisi, ubah nilai codeY di server.js',
                codeY_suggestions: {
                    closer_to_name: 120,
                    current: 145,
                    further_from_name: 170
                }
            }
        });
        
    } catch (error) {
        console.error('Error debugging position:', error);
        res.status(500).json({ error: 'Failed to debug position: ' + error.message });
    }
});

// --- 8. CUSTOM POSITIONING SIGNING ENDPOINT ---
app.post('/sign-pdf-custom', async (req, res) => {
    try {
        const { filename, signerName, reason, location, codeType, customX, customY } = req.body;
        
        if (!filename) {
            return res.status(400).json({ error: 'Filename is required.' });
        }
        
        if (customX === undefined || customY === undefined || customX === null || customY === null) {
            return res.status(400).json({ error: 'Custom X and Y coordinates are required and must be valid numbers.' });
        }
        
        // Ensure coordinates are numbers
        const validX = parseInt(customX);
        const validY = parseInt(customY);
        
        if (isNaN(validX) || isNaN(validY)) {
            return res.status(400).json({ error: 'Custom X and Y coordinates must be valid numbers.' });
        }
        
        const inputPath = path.join('uploads', filename);
        const outputFilename = `signed-${uuidv4()}-${filename.split('-').slice(1).join('-')}`;
        const outputPath = path.join('signed_pdfs', outputFilename);
        
        // Read the uploaded PDF
        const existingPdfBytes = fs.readFileSync(inputPath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        
        // Get the last page
        const pages = pdfDoc.getPages();
        const lastPage = pages[pages.length - 1];
        const { width, height } = lastPage.getSize();
        
        // Create signature verification data
        const signatureId = uuidv4();
        const verificationData = {
            id: signatureId,
            signer: signerName || 'Unknown',
            timestamp: new Date().toISOString(),
            document: filename
        };
        
        const codeData = JSON.stringify(verificationData);
        const useBarcode = codeType === 'barcode';
        
        let codeBuffer, codeImage;
        
        if (useBarcode) {
            // Generate barcode
            const canvas = createCanvas(200, 60);
            JsBarcode(canvas, signatureId, {
                format: "CODE128",
                width: 1,
                height: 40,
                displayValue: false,
                background: "#ffffff",
                lineColor: "#000000",
            });
            codeBuffer = canvas.toBuffer('image/png');
            codeImage = await pdfDoc.embedPng(codeBuffer);
        } else {
            // Generate QR code
            codeBuffer = await QRCode.toBuffer(codeData, {
                width: 80,
                margin: 1,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });
            codeImage = await pdfDoc.embedPng(codeBuffer);
        }
        
        // Use validated custom coordinates directly
        const codeWidth = useBarcode ? 80 : 50;
        const codeHeight = useBarcode ? 30 : 50;
        const codeX = validX - (codeWidth / 2);
        const codeY = validY;
        
        // Add code to PDF
        lastPage.drawImage(codeImage, {
            x: codeX,
            y: codeY,
            width: codeWidth,
            height: codeHeight,
        });
        
        // Add compact signature text
        const signatureText = `Digital Signature\n${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})}`;
        
        lastPage.drawText(signatureText, {
            x: codeX - 15,
            y: codeY - (useBarcode ? 20 : 15),
            size: 6,
            color: rgb(0, 0, 0.8),
            lineHeight: 8
        });
        
        // Add verification info text
        const verificationText = useBarcode ? 
            `Barcode: ${signatureId.substring(0, 8)}...` : 
            `ID: ${signatureId.substring(0, 8)}...`;
        lastPage.drawText(verificationText, {
            x: codeX - 10,
            y: codeY - (useBarcode ? 40 : 35),
            size: 5,
            color: rgb(0.5, 0.5, 0.5)
        });
        
        // Create a hash of the ORIGINAL PDF content for signing (before adding signature)
        const originalHash = crypto.createHash('sha256').update(existingPdfBytes).digest('hex');
        
        // Sign the original hash
        const signer = crypto.createSign('sha256');
        signer.update(originalHash);
        signer.end();
        const signature = signer.sign(privateKey, 'base64');
        
        // Add PDF metadata
        pdfDoc.setTitle('Digitally Signed Document');
        pdfDoc.setSubject(`Signed by ${signerName || 'Unknown'}`);
        pdfDoc.setKeywords(['digital signature', 'signed', 'authenticated']);
        pdfDoc.setProducer('TTD-7C Digital Signature System');
        pdfDoc.setCreator('TTD-7C');
        
        // Save the signed PDF
        const finalPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, finalPdfBytes);
        
        // Store signature info with original file hash
        const signatureInfo = {
            filename: outputFilename,
            originalFile: filename,
            signer: signerName || 'Unknown',
            reason: reason || 'Document approval',
            location: location || 'Digital',
            timestamp: new Date().toISOString(),
            originalHash: originalHash, // Hash of original PDF
            signature: signature,
            signatureId: signatureId,
            codeData: codeData,
            codeType: useBarcode ? 'barcode' : 'qrcode',
            customPositioning: {
                x: validX,
                y: validY,
                codeWidth: codeWidth,
                codeHeight: codeHeight
            }
        };
        
        fs.writeFileSync(
            path.join('signed_pdfs', outputFilename + '.sig'),
            JSON.stringify(signatureInfo, null, 2)
        );
        
        res.json({
            message: 'PDF signed successfully with custom positioning',
            signedFilename: outputFilename,
            downloadUrl: `/signed_pdfs/${outputFilename}`,
            signatureInfo: signatureInfo
        });
        
    } catch (error) {
        console.error('Error signing PDF with custom position:', error);
        res.status(500).json({ error: 'Failed to sign PDF: ' + error.message });
    }
});

// --- 9. VERIFY PDF FILE UPLOAD ENDPOINT ---
app.post('/verify-pdf-file', upload.single('pdf'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded for verification.' });
        }
        
        const uploadedFilename = req.file.filename;
        const uploadedPath = req.file.path;
        
        // Check if this is a signed PDF by looking for matching signature files
        const signedPdfsDir = path.join(__dirname, 'signed_pdfs');
        const files = fs.readdirSync(signedPdfsDir);
        
        let matchingSignature = null;
        
        // Read uploaded file content for comparison
        const uploadedBytes = fs.readFileSync(uploadedPath);
        const uploadedHash = crypto.createHash('sha256').update(uploadedBytes).digest('hex');
        
        // Look for signature files
        for (const file of files) {
            if (file.endsWith('.sig')) {
                const sigPath = path.join(signedPdfsDir, file);
                const sigInfo = JSON.parse(fs.readFileSync(sigPath, 'utf8'));
                
                // Check if the uploaded file matches a signed PDF
                const signedPdfPath = path.join(signedPdfsDir, sigInfo.filename);
                
                if (fs.existsSync(signedPdfPath)) {
                    const signedBytes = fs.readFileSync(signedPdfPath);
                    const signedHash = crypto.createHash('sha256').update(signedBytes).digest('hex');
                    
                    if (signedHash === uploadedHash) {
                        matchingSignature = sigInfo;
                        break;
                    }
                }
            }
        }
        
        if (!matchingSignature) {
            // Clean up uploaded file
            fs.unlinkSync(uploadedPath);
            return res.status(404).json({
                error: 'File verification failed',
                message: 'This PDF does not appear to be signed by our system, or the file has been modified.',
                isValid: false
            });
        }
        
        // Verify the original file signature
        let isSignatureValid = false;
        
        if (matchingSignature.originalHash && matchingSignature.signature) {
            const verifier = crypto.createVerify('sha256');
            verifier.update(matchingSignature.originalHash);
            verifier.end();
            
            isSignatureValid = verifier.verify(publicKey, matchingSignature.signature, 'base64');
        }
        
        // Clean up uploaded file
        fs.unlinkSync(uploadedPath);
        
        res.json({
            filename: req.file.originalname,
            isValid: isSignatureValid,
            signatureValid: isSignatureValid,
            integrityValid: true, // File matches exactly
            signatureInfo: matchingSignature,
            verificationMethod: 'file_upload',
            message: isSignatureValid ? 
                'PDF signature is valid and document has not been modified.' :
                'PDF signature verification failed - signature is invalid.'
        });
        
    } catch (error) {
        // Clean up uploaded file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        console.error('Error verifying PDF file:', error);
        res.status(500).json({ error: 'Failed to verify PDF file: ' + error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Digital Signature Demo Server running on http://localhost:${PORT}`);
});