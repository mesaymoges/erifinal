import { db } from '@/db';
import { weeklySnapshots } from '@/db/schema';

async function main() {
    // Calculate current week dates (Monday to Sunday)
    const now = new Date();
    const currentDay = now.getUTCDay();
    const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
    
    // Get Monday 00:00 UTC of current week
    const weekStart = new Date(now);
    weekStart.setUTCDate(now.getUTCDate() - daysFromMonday);
    weekStart.setUTCHours(0, 0, 0, 0);
    
    // Get Sunday 23:59 UTC of current week
    const weekEnd = new Date(weekStart);
    weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
    weekEnd.setUTCHours(23, 59, 59, 999);
    
    // Format dates as YYYY-MM-DD
    const formatDate = (date: Date): string => {
        return date.toISOString().split('T')[0];
    };
    
    const sampleSnapshots = [
        {
            weekStartDate: formatDate(weekStart),
            weekEndDate: formatDate(weekEnd),
            createdAt: new Date().toISOString(),
        }
    ];

    await db.insert(weeklySnapshots).values(sampleSnapshots);
    
    console.log('✅ Weekly snapshots seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});