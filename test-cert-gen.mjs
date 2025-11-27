import certificateService from './lib/services/certificateService_replacement.js';

async function test() {
    try {
        console.log('Starting certificate generation test...');
        const result = await certificateService.generateCertificate(
            {
                name: 'Test User',
                phone: '1234567890',
                school: 'Test School',
                language: 'English',
                state: 'Test State',
                district: 'Test District'
            },
            {
                totalScore: 10,
                maxScore: 10,
                percentage: 100,
                attempts: []
            }
        );
        console.log('Certificate generated successfully:', result);
    } catch (error) {
        console.error('Error generating certificate:', error);
    }
}

test();
