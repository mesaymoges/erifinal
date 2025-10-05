import { db } from '@/db';
import { institutions } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleInstitutions = [
        {
            openalexId: 'https://openalex.org/I86987651',
            name: 'Addis Ababa University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I42376482',
            name: 'Bahir Dar University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I73954627',
            name: 'Jimma University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I95847291',
            name: 'Mekelle University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I38462751',
            name: 'Hawassa University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I67523894',
            name: 'University of Gondar',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I52847362',
            name: 'Haramaya University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I84726193',
            name: 'Debre Tabor University',
            countryCode: 'ET',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I205783295',
            name: 'Harvard University',
            countryCode: 'US',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I136199984',
            name: 'University of Oxford',
            countryCode: 'GB',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I157725225',
            name: 'University of Toronto',
            countryCode: 'CA',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I86395462',
            name: 'University of Nairobi',
            countryCode: 'KE',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I92748571',
            name: 'Makerere University',
            countryCode: 'UG',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I71240020',
            name: 'University of Cape Town',
            countryCode: 'ZA',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'https://openalex.org/I154802530',
            name: 'Australian National University',
            countryCode: 'AU',
            createdAt: currentTime,
            updatedAt: currentTime,
        }
    ];

    await db.insert(institutions).values(sampleInstitutions);
    
    console.log('✅ Institutions seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});