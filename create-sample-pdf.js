const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fs = require('fs');

async function createSamplePDF() {
    console.log('Creating sample PDF for testing...');

    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const { width, height } = page.getSize();

    // Load fonts
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Add header
    page.drawText('FAKULTAS SAINS DAN TEKNOLOGI', {
        x: 50,
        y: height - 80,
        size: 16,
        font: helveticaBold,
        color: rgb(0, 0, 0),
    });

    page.drawText('UNIVERSITAS ISLAM NEGERI SYARIF HIDAYATULLAH JAKARTA', {
        x: 50,
        y: height - 105,
        size: 14,
        font: helveticaBold,
        color: rgb(0, 0, 0),
    });

    page.drawText('KARTU RENCANA STUDI', {
        x: 50,
        y: height - 140,
        size: 18,
        font: helveticaBold,
        color: rgb(0, 0, 0),
    });

    // Add student information
    const studentInfo = [
        'NAMA    : MUHAMMAD GILANG RAMADHAN',
        'NIM     : 11190930000106',
        'FAKULTAS : Sains dan Teknologi',
        'PROGRAM  : Sistem Informasi',
        'JENJANG  : S1',
        'TAHUN AKADEMIK : 2025/2026 Ganjil',
        'SEMESTER : 13',
        'DOSEN PA : Muhamad Nur Gunawan'
    ];

    let yPosition = height - 180;
    studentInfo.forEach(info => {
        page.drawText(info, {
            x: 50,
            y: yPosition,
            size: 11,
            font: helveticaFont,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;
    });

    // Add table header
    yPosition -= 30;
    page.drawRectangle({
        x: 45,
        y: yPosition - 25,
        width: 505,
        height: 25,
        borderColor: rgb(0, 0, 0),
        borderWidth: 1,
        color: rgb(0.9, 0.9, 0.9),
    });

    const headers = ['No.', 'Kode', 'Matakuliah', 'SKS', 'Kls.', 'Ruang', 'Dosen', 'Hari/Jam'];
    const columnWidths = [30, 60, 180, 30, 30, 80, 95, 80];
    let xPosition = 50;

    headers.forEach((header, index) => {
        page.drawText(header, {
            x: xPosition + 2,
            y: yPosition - 18,
            size: 10,
            font: helveticaBold,
            color: rgb(0, 0, 0),
        });
        xPosition += columnWidths[index];
    });

    // Add table rows
    const courses = [
        ['1', 'ABI 6133', 'PRAKTEK KERJA LAPANGAN (PKL)', '3', 'A,B,C,D', '', 'Dr. Qurrotul Aini, M.T.', ''],
        ['2', 'ABI 8605', 'SKRIPSI', '6', 'A,B,C,D', '', 'Dr. Qurrotul Aini, M.T.', ''],
        ['3', 'UIN 4265', 'SEMINAR SKRIPSI', '1', 'A,B,C,D', '', 'Dr. Qurrotul Aini, M.T.', '']
    ];

    yPosition -= 25;
    courses.forEach(course => {
        xPosition = 50;
        
        // Draw row border
        page.drawRectangle({
            x: 45,
            y: yPosition - 20,
            width: 505,
            height: 20,
            borderColor: rgb(0, 0, 0),
            borderWidth: 0.5,
        });

        course.forEach((cell, index) => {
            page.drawText(cell, {
                x: xPosition + 2,
                y: yPosition - 15,
                size: 9,
                font: helveticaFont,
                color: rgb(0, 0, 0),
            });
            xPosition += columnWidths[index];
        });
        yPosition -= 20;
    });

    // Add total SKS
    page.drawText('Jumlah SKS: 10', {
        x: 450,
        y: yPosition - 10,
        size: 11,
        font: helveticaBold,
        color: rgb(0, 0, 0),
    });

    // Add date
    page.drawText('Jakarta, 17 Oktober 2025', {
        x: 400,
        y: yPosition - 50,
        size: 11,
        font: helveticaFont,
        color: rgb(0, 0, 0),
    });

    // Add signature areas
    const signatureY = yPosition - 90;
    
    // Three signature boxes
    const signatureBoxes = [
        { title: 'Menyetujui,\nKetua / Sekretaris Program Studi', x: 80 },
        { title: 'Disetujui Oleh,\nDosen PA', x: 250 },
        { title: 'Mahasiswa', x: 420 }
    ];

    signatureBoxes.forEach(box => {
        // Draw signature area border
        page.drawRectangle({
            x: box.x - 30,
            y: signatureY - 100,
            width: 140,
            height: 120,
            borderColor: rgb(0.7, 0.7, 0.7),
            borderWidth: 1,
        });

        page.drawText(box.title, {
            x: box.x - 20,
            y: signatureY + 10,
            size: 10,
            font: helveticaFont,
            color: rgb(0, 0, 0),
        });
    });

    // Add signature names and IDs
    page.drawText('Dr. Qurrotul Aini, M.T.\nNIP.197303252009012001', {
        x: 60,
        y: signatureY - 120,
        size: 9,
        font: helveticaFont,
        color: rgb(0, 0, 0),
    });

    page.drawText('Muhamad Nur Gunawan MBA\nNIP.197912062023211005', {
        x: 220,
        y: signatureY - 120,
        size: 9,
        font: helveticaFont,
        color: rgb(0, 0, 0),
    });

    page.drawText('MUHAMMAD GILANG RAMADHAN\nNIM.11190930000106', {
        x: 380,
        y: signatureY - 120,
        size: 9,
        font: helveticaFont,
        color: rgb(0, 0, 0),
    });

    // Save the PDF
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync('sample-krs.pdf', pdfBytes);

    console.log('Sample PDF created: sample-krs.pdf');
    console.log('You can now use this file to test the digital signature system.');
}

// Generate sample PDF if run directly
if (require.main === module) {
    createSamplePDF().catch(console.error);
}

module.exports = createSamplePDF;
