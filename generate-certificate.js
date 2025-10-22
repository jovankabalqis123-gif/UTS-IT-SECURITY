const forge = require('node-forge');
const fs = require('fs');

function generateCertificate() {
    console.log('Generating new certificate and key pair...');

    // Generate a key pair
    const keys = forge.pki.rsa.generateKeyPair(2048);

    // Create a certificate
    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = '01';
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10); // Valid for 10 years

    // Set certificate attributes
    const attrs = [
        {
            name: 'countryName',
            value: 'ID'
        },
        {
            name: 'stateOrProvinceName',
            value: 'Jakarta'
        },
        {
            name: 'localityName',
            value: 'Jakarta'
        },
        {
            name: 'organizationName',
            value: 'TTD-7C Digital Signature System'
        },
        {
            name: 'organizationalUnitName',
            value: 'Digital Signature Department'
        },
        {
            name: 'commonName',
            value: 'TTD-7C Certificate Authority'
        }
    ];

    cert.setSubject(attrs);
    cert.setIssuer(attrs);

    // Set extensions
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
        },
        {
            name: 'nsCertType',
            client: true,
            server: true,
            email: true,
            objsign: true,
            sslCA: true,
            emailCA: true,
            objCA: true
        }
    ]);

    // Self-sign certificate
    cert.sign(keys.privateKey);

    // Convert to PEM format
    const certPem = forge.pki.certificateToPem(cert);
    const keyPem = forge.pki.privateKeyToPem(keys.privateKey);
    const publicKeyPem = forge.pki.publicKeyToPem(keys.publicKey);

    // Save files
    fs.writeFileSync('certificate.pem', certPem);
    fs.writeFileSync('private_key_x509.pem', keyPem);
    fs.writeFileSync('public_key_x509.pem', publicKeyPem);

    console.log('Certificate and keys generated successfully!');
    console.log('Files created:');
    console.log('- certificate.pem (X.509 Certificate)');
    console.log('- private_key_x509.pem (Private Key)');
    console.log('- public_key_x509.pem (Public Key)');

    // Display certificate info
    console.log('\nCertificate Information:');
    console.log('Serial Number:', cert.serialNumber);
    console.log('Valid From:', cert.validity.notBefore);
    console.log('Valid To:', cert.validity.notAfter);
    console.log('Subject:', cert.subject.getField('CN').value);
    console.log('Issuer:', cert.issuer.getField('CN').value);

    return {
        certificate: certPem,
        privateKey: keyPem,
        publicKey: publicKeyPem
    };
}

// Generate certificate if run directly
if (require.main === module) {
    generateCertificate();
}

module.exports = generateCertificate;
