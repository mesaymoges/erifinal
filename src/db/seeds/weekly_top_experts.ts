import { db } from '@/db';
import { weeklyTopExperts } from '@/db/schema';

async function main() {
    const sampleTopExperts = [
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2312847659',
            authorName: 'Dr. Haile Gebrselassie Tadesse',
            publicationsCount: 42,
            institutionName: 'Addis Ababa University',
            institutionId: 'https://openalex.org/I205783295',
            position: 1,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2987654321',
            authorName: 'Prof. Almaz Negash Wolde',
            publicationsCount: 38,
            institutionName: 'Jimma University',
            institutionId: 'https://openalex.org/I4210158574',
            position: 2,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2456789123',
            authorName: 'Dr. Bekele Teshome Worku',
            publicationsCount: 35,
            institutionName: 'Bahir Dar University',
            institutionId: 'https://openalex.org/I2802532974',
            position: 3,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2789456123',
            authorName: 'Prof. Tigist Menkir Abebe',
            publicationsCount: 33,
            institutionName: 'Hawassa University',
            institutionId: 'https://openalex.org/I4210103927',
            position: 4,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2654987321',
            authorName: 'Dr. Alemayehu Assefa Gebre',
            publicationsCount: 31,
            institutionName: 'Mekelle University',
            institutionId: 'https://openalex.org/I4210088645',
            position: 5,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2321654987',
            authorName: 'Prof. Rahel Bekele Teshome',
            publicationsCount: 29,
            institutionName: 'Addis Ababa Science and Technology University',
            institutionId: 'https://openalex.org/I4210158701',
            position: 6,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2147852369',
            authorName: 'Dr. Dawit Hailu Mengistu',
            publicationsCount: 27,
            institutionName: 'Ethiopian Institute of Technology',
            institutionId: 'https://openalex.org/I4210161834',
            position: 7,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2963741852',
            authorName: 'Prof. Selamawit Tekle Mariam',
            publicationsCount: 24,
            institutionName: 'Adama Science and Technology University',
            institutionId: 'https://openalex.org/I4210153821',
            position: 8,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2753951846',
            authorName: 'Dr. Yohannes Derese Ayalew',
            publicationsCount: 21,
            institutionName: 'Haramaya University',
            institutionId: 'https://openalex.org/I38079210',
            position: 9,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            authorOpenalexId: 'https://openalex.org/A2486159372',
            authorName: 'Prof. Hiwot Tadesse Girma',
            publicationsCount: 18,
            institutionName: 'Arba Minch University',
            institutionId: 'https://openalex.org/I4210089534',
            position: 10,
            createdAt: new Date().toISOString(),
        }
    ];

    await db.insert(weeklyTopExperts).values(sampleTopExperts);
    
    console.log('✅ Weekly top experts seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});