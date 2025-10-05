import { db } from '@/db';
import { authors } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleAuthors = [
        // Ethiopian researchers (15)
        {
            openalexId: 'https://openalex.org/A2847593621',
            name: 'Dr. Aklilu Lemma Bekele',
            lastKnownInstitutionId: 1,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A3956284739',
            name: 'Prof. Selamawit Teshome Hailu',
            lastKnownInstitutionId: 2,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A4729583641',
            name: 'Dr. Dawit Mekonnen Girma',
            lastKnownInstitutionId: 3,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A5847392856',
            name: 'Prof. Tigist Assefa Woldemichael',
            lastKnownInstitutionId: 1,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A6294857361',
            name: 'Dr. Getachew Tadesse Bekele',
            lastKnownInstitutionId: 4,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A7384920573',
            name: 'Prof. Meseret Girma Kebede',
            lastKnownInstitutionId: 5,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A8473920584',
            name: 'Dr. Temesgen Alemu Desta',
            lastKnownInstitutionId: 2,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A9584720393',
            name: 'Prof. Hanna Worku Tesfaye',
            lastKnownInstitutionId: 6,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1038475926',
            name: 'Dr. Berhanu Kassie Mulugeta',
            lastKnownInstitutionId: 7,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1147392857',
            name: 'Prof. Yodit Solomon Abebe',
            lastKnownInstitutionId: 8,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1258394728',
            name: 'Dr. Mulugeta Haile Gebremedhin',
            lastKnownInstitutionId: 3,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1369485720',
            name: 'Prof. Almaz Tefera Negash',
            lastKnownInstitutionId: 1,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1478593640',
            name: 'Dr. Zelalem Kassahun Wolde',
            lastKnownInstitutionId: 4,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1587394829',
            name: 'Prof. Rahel Bekele Shiferaw',
            lastKnownInstitutionId: 5,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1694857302',
            name: 'Dr. Yonas Tilahun Mesfin',
            lastKnownInstitutionId: 2,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        // International researchers (10)
        {
            openalexId: 'https://openalex.org/A1758394620',
            name: 'Prof. Michael Chen',
            lastKnownInstitutionId: 9,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1867485731',
            name: 'Dr. Sarah Johnson',
            lastKnownInstitutionId: 10,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A1976394852',
            name: 'Prof. Ahmed Hassan',
            lastKnownInstitutionId: 11,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2085739461',
            name: 'Dr. Maria Rodriguez',
            lastKnownInstitutionId: 12,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2194857302',
            name: 'Prof. David Thompson',
            lastKnownInstitutionId: 13,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2303948573',
            name: 'Dr. Priya Sharma',
            lastKnownInstitutionId: 14,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2412857394',
            name: 'Prof. Jean-Pierre Dubois',
            lastKnownInstitutionId: 15,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2521739485',
            name: 'Dr. Emma Wilson',
            lastKnownInstitutionId: 9,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2630485796',
            name: 'Prof. Roberto Silva',
            lastKnownInstitutionId: 10,
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/A2739584607',
            name: 'Dr. Liu Wei',
            lastKnownInstitutionId: 11,
            createdAt: currentTime,
            updatedAt: currentTime,
        }
    ];

    await db.insert(authors).values(sampleAuthors);
    
    console.log('✅ Authors seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});