import { db } from '@/db';
import { weeklyFeaturedAuthors } from '@/db/schema';

async function main() {
    const sampleFeaturedAuthors = [
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345678',
            name: 'Dr. Addis Alemayehu',
            institutionName: 'Addis Ababa University',
            institutionId: 'https://openalex.org/I123456789',
            countryCode: 'ET',
            position: 1,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345679',
            name: 'Prof. Tsegaye Bekele',
            institutionName: 'Ethiopian Institute of Technology',
            institutionId: 'https://openalex.org/I123456790',
            countryCode: 'ET',
            position: 2,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345680',
            name: 'Dr. Hanna Wolde',
            institutionName: 'Bahir Dar University',
            institutionId: 'https://openalex.org/I123456791',
            countryCode: 'ET',
            position: 3,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345681',
            name: 'Dr. Mekonnen Tadesse',
            institutionName: 'Jimma University',
            institutionId: 'https://openalex.org/I123456792',
            countryCode: 'ET',
            position: 4,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345682',
            name: 'Prof. Almaz Bekele',
            institutionName: 'Hawassa University',
            institutionId: 'https://openalex.org/I123456793',
            countryCode: 'ET',
            position: 5,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345683',
            name: 'Dr. Tesfaye Negash',
            institutionName: 'Mekelle University',
            institutionId: 'https://openalex.org/I123456794',
            countryCode: 'ET',
            position: 6,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345684',
            name: 'Dr. Zara Yohannes',
            institutionName: 'Gondar University',
            institutionId: 'https://openalex.org/I123456795',
            countryCode: 'ET',
            position: 7,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/A2312345685',
            name: 'Prof. Dawit Haile',
            institutionName: 'Arba Minch University',
            institutionId: 'https://openalex.org/I123456796',
            countryCode: 'ET',
            position: 8,
            createdAt: new Date().toISOString(),
        }
    ];

    await db.insert(weeklyFeaturedAuthors).values(sampleFeaturedAuthors);
    
    console.log('✅ Weekly featured authors seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});