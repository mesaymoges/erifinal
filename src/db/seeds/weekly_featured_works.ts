import { db } from '@/db';
import { weeklyFeaturedWorks } from '@/db/schema';

async function main() {
    const sampleFeaturedWorks = [
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4367891234',
            title: 'Machine Learning Applications in Ethiopian Agriculture: A Comprehensive Review',
            publicationDate: '2024-03-15',
            hostVenue: 'Journal of African Agricultural Research',
            isOa: true,
            coverUrl: 'https://via.placeholder.com/300x400/0066CC/FFFFFF?text=ML+Agriculture',
            institutionName: 'Addis Ababa University',
            institutionId: 'https://openalex.org/I38484848',
            position: 1,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4398765432',
            title: 'Climate Change Adaptation Strategies in Sub-Saharan Africa: Evidence from Ethiopia',
            publicationDate: '2024-02-28',
            hostVenue: 'Environmental Science & Policy',
            isOa: false,
            coverUrl: 'https://via.placeholder.com/300x400/009900/FFFFFF?text=Climate+Research',
            institutionName: 'Bahir Dar University',
            institutionId: 'https://openalex.org/I39595959',
            position: 2,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4312456789',
            title: 'Quantum Computing Algorithms for Cryptographic Security Enhancement',
            publicationDate: '2024-01-20',
            hostVenue: 'Nature Quantum Information',
            isOa: true,
            coverUrl: 'https://via.placeholder.com/300x400/6600CC/FFFFFF?text=Quantum+Computing',
            institutionName: 'Jimma University',
            institutionId: 'https://openalex.org/I40606060',
            position: 3,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4345678901',
            title: 'Biodiversity Conservation in the Ethiopian Highlands: Community-Based Approaches',
            publicationDate: '2023-12-10',
            hostVenue: 'Conservation Biology',
            isOa: true,
            coverUrl: 'https://via.placeholder.com/300x400/228B22/FFFFFF?text=Biodiversity',
            institutionName: 'Mekelle University',
            institutionId: 'https://openalex.org/I41717171',
            position: 4,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4378901234',
            title: 'Renewable Energy Integration in Developing Nations: A Case Study of Solar Power in Ethiopia',
            publicationDate: '2023-11-25',
            hostVenue: 'Renewable and Sustainable Energy Reviews',
            isOa: false,
            coverUrl: 'https://via.placeholder.com/300x400/FF6600/FFFFFF?text=Solar+Energy',
            institutionName: 'Hawassa University',
            institutionId: 'https://openalex.org/I42828282',
            position: 5,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4389012345',
            title: 'Traditional Medicine and Modern Healthcare: Ethnobotanical Studies in Northern Ethiopia',
            publicationDate: '2023-10-18',
            hostVenue: 'Journal of Ethnopharmacology',
            isOa: true,
            coverUrl: 'https://via.placeholder.com/300x400/8B4513/FFFFFF?text=Ethnobotany',
            institutionName: 'Gondar University',
            institutionId: 'https://openalex.org/I43939393',
            position: 6,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4356789012',
            title: 'Water Resource Management in Arid Regions: Innovative Solutions from the Horn of Africa',
            publicationDate: '2023-09-30',
            hostVenue: 'Water Resources Research',
            isOa: false,
            coverUrl: 'https://via.placeholder.com/300x400/4682B4/FFFFFF?text=Water+Management',
            institutionName: 'Haramaya University',
            institutionId: 'https://openalex.org/I45050505',
            position: 7,
            createdAt: new Date().toISOString(),
        },
        {
            snapshotId: 1,
            openalexId: 'https://openalex.org/W4367890123',
            title: 'Educational Technology in Low-Resource Settings: Digital Learning Platforms for Ethiopian Students',
            publicationDate: '2023-08-15',
            hostVenue: 'Computers & Education',
            isOa: true,
            coverUrl: 'https://via.placeholder.com/300x400/DC143C/FFFFFF?text=EdTech',
            institutionName: 'Addis Ababa University',
            institutionId: 'https://openalex.org/I38484848',
            position: 8,
            createdAt: new Date().toISOString(),
        }
    ];

    await db.insert(weeklyFeaturedWorks).values(sampleFeaturedWorks);
    
    console.log('✅ Weekly featured works seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});