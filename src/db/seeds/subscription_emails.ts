import { db } from '@/db';
import { subscriptionEmails } from '@/db/schema';

async function main() {
    const sampleEmails = [
        {
            email: 'john.doe@university.edu',
            confirmedAt: new Date('2024-02-15T10:30:00Z').toISOString(),
        },
        {
            email: 'sarah.johnson@research.org',
            confirmedAt: new Date('2024-01-20T14:45:00Z').toISOString(),
        },
        {
            email: 'mike.chen@gmail.com',
            confirmedAt: null,
        },
        {
            email: 'dr.williams@stanford.edu',
            confirmedAt: new Date('2024-03-01T09:15:00Z').toISOString(),
        },
        {
            email: 'researcher.brown@mit.edu',
            confirmedAt: new Date('2024-02-28T16:20:00Z').toISOString(),
        },
        {
            email: 'alex.taylor@hotmail.com',
            confirmedAt: null,
        },
        {
            email: 'prof.garcia@berkeley.edu',
            confirmedAt: new Date('2024-01-25T11:10:00Z').toISOString(),
        },
        {
            email: 'lisa.anderson@yahoo.com',
            confirmedAt: null,
        },
        {
            email: 'david.lee@harvard.edu',
            confirmedAt: new Date('2024-02-10T13:30:00Z').toISOString(),
        },
        {
            email: 'maria.rodriguez@outlook.com',
            confirmedAt: new Date('2024-03-05T08:45:00Z').toISOString(),
        }
    ];

    await db.insert(subscriptionEmails).values(sampleEmails);
    
    console.log('✅ Subscription emails seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});