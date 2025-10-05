import { db } from '@/db';
import { venues } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleVenues = [
        {
            openalexId: 'https://openalex.org/S137773608',
            displayName: 'Nature',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S205749712',
            displayName: 'Science',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455444',
            displayName: 'PLOS ONE',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2735329575',
            displayName: 'The Lancet',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S178762700',
            displayName: 'New England Journal of Medicine',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S4210168686',
            displayName: 'Journal of Agricultural Science',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S45694670',
            displayName: 'IEEE Transactions on Engineering Management',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455445',
            displayName: 'Social Science & Medicine',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455446',
            displayName: 'African Journal of Agricultural Research',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455447',
            displayName: 'East African Medical Journal',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455448',
            displayName: 'Ethiopian Journal of Health Sciences',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455449',
            displayName: 'Journal of African Earth Sciences',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455450',
            displayName: 'African Journal of Biotechnology',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455451',
            displayName: 'Tropical Medicine & International Health',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455452',
            displayName: 'African Journal of Food Science',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455453',
            displayName: 'International Journal of Engineering Science',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455454',
            displayName: 'Ethiopian Journal of Education and Sciences',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455455',
            displayName: 'African Journal of Environmental Science and Technology',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455456',
            displayName: 'Journal of Veterinary Medicine and Animal Health',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/S2764455457',
            displayName: 'Ethiopian Journal of Business and Economics',
            createdAt: currentTime,
            updatedAt: currentTime,
        }
    ];

    await db.insert(venues).values(sampleVenues);
    
    console.log('✅ Venues seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});