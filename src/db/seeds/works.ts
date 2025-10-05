import { db } from '@/db';
import { works } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleWorks = [
        {
            openalexId: 'W2741809807',
            title: 'Climate-Smart Agriculture Adoption Among Smallholder Farmers in Ethiopia: A Multi-Regional Analysis',
            publicationDate: '2024-03-15',
            citationsCount: 12,
            venueId: '3',
            concepts: JSON.stringify([
                { display_name: 'Agriculture', level: 0, score: 0.95 },
                { display_name: 'Climate change', level: 1, score: 0.87 },
                { display_name: 'Smallholder farming', level: 2, score: 0.92 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3021456789',
            title: 'Machine Learning Approaches for Early Detection of Crop Diseases in Sub-Saharan Africa',
            publicationDate: '2024-01-22',
            citationsCount: 28,
            venueId: '7',
            concepts: JSON.stringify([
                { display_name: 'Machine learning', level: 0, score: 0.93 },
                { display_name: 'Plant pathology', level: 1, score: 0.89 },
                { display_name: 'Computer vision', level: 2, score: 0.76 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2955678123',
            title: 'Traditional Medicine and Modern Healthcare Integration in Rural Ethiopian Communities',
            publicationDate: '2023-11-08',
            citationsCount: 45,
            venueId: '12',
            concepts: JSON.stringify([
                { display_name: 'Traditional medicine', level: 0, score: 0.91 },
                { display_name: 'Public health', level: 1, score: 0.85 },
                { display_name: 'Healthcare delivery', level: 2, score: 0.78 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3156789234',
            title: 'Renewable Energy Potential and Grid Integration Challenges in East Africa',
            publicationDate: '2024-02-10',
            citationsCount: 19,
            venueId: '5',
            concepts: JSON.stringify([
                { display_name: 'Renewable energy', level: 0, score: 0.94 },
                { display_name: 'Electrical engineering', level: 1, score: 0.88 },
                { display_name: 'Energy policy', level: 2, score: 0.73 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2834567890',
            title: 'Water Resource Management in the Blue Nile Basin: A Transboundary Perspective',
            publicationDate: '2023-09-25',
            citationsCount: 67,
            venueId: '8',
            concepts: JSON.stringify([
                { display_name: 'Water resources', level: 0, score: 0.96 },
                { display_name: 'Environmental engineering', level: 1, score: 0.82 },
                { display_name: 'International relations', level: 2, score: 0.69 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3267890345',
            title: 'Artificial Intelligence in Drug Discovery: Applications and Challenges',
            publicationDate: '2024-01-05',
            citationsCount: 156,
            venueId: '15',
            concepts: JSON.stringify([
                { display_name: 'Artificial intelligence', level: 0, score: 0.97 },
                { display_name: 'Pharmacology', level: 1, score: 0.91 },
                { display_name: 'Drug development', level: 2, score: 0.84 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2712345678',
            title: 'Gender Disparities in STEM Education: Evidence from Ethiopian Universities',
            publicationDate: '2023-12-18',
            citationsCount: 34,
            venueId: '11',
            concepts: JSON.stringify([
                { display_name: 'Gender studies', level: 0, score: 0.89 },
                { display_name: 'Education', level: 1, score: 0.86 },
                { display_name: 'STEM education', level: 2, score: 0.91 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3378901456',
            title: 'Quantum Computing Applications in Cryptography and Security',
            publicationDate: '2024-02-28',
            citationsCount: 8,
            venueId: '6',
            concepts: JSON.stringify([
                { display_name: 'Quantum computing', level: 0, score: 0.95 },
                { display_name: 'Cryptography', level: 1, score: 0.92 },
                { display_name: 'Computer security', level: 2, score: 0.79 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2889012567',
            title: 'Coffee Production Sustainability and Economic Impact in Ethiopia',
            publicationDate: '2023-10-12',
            citationsCount: 78,
            venueId: '14',
            concepts: JSON.stringify([
                { display_name: 'Agricultural economics', level: 0, score: 0.93 },
                { display_name: 'Sustainability', level: 1, score: 0.88 },
                { display_name: 'Coffee cultivation', level: 2, score: 0.96 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3123456789',
            title: 'Telemedicine Implementation in Low-Resource Settings: Lessons from Africa',
            publicationDate: '2024-01-30',
            citationsCount: 23,
            venueId: '9',
            concepts: JSON.stringify([
                { display_name: 'Telemedicine', level: 0, score: 0.94 },
                { display_name: 'Healthcare technology', level: 1, score: 0.87 },
                { display_name: 'Global health', level: 2, score: 0.81 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2990123678',
            title: 'Urban Planning and Sustainable Development in Addis Ababa',
            publicationDate: '2023-08-15',
            citationsCount: 56,
            venueId: '10',
            concepts: JSON.stringify([
                { display_name: 'Urban planning', level: 0, score: 0.92 },
                { display_name: 'Sustainable development', level: 1, score: 0.89 },
                { display_name: 'African cities', level: 2, score: 0.85 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3234567890',
            title: 'Blockchain Technology for Supply Chain Transparency in Agriculture',
            publicationDate: '2024-03-05',
            citationsCount: 15,
            venueId: '4',
            concepts: JSON.stringify([
                { display_name: 'Blockchain', level: 0, score: 0.96 },
                { display_name: 'Supply chain management', level: 1, score: 0.84 },
                { display_name: 'Agricultural technology', level: 2, score: 0.77 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2756789012',
            title: 'Mental Health Services in Post-Conflict Communities: Ethiopian Case Study',
            publicationDate: '2023-07-20',
            citationsCount: 89,
            venueId: '13',
            concepts: JSON.stringify([
                { display_name: 'Mental health', level: 0, score: 0.95 },
                { display_name: 'Post-conflict recovery', level: 1, score: 0.88 },
                { display_name: 'Community psychology', level: 2, score: 0.82 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3345678901',
            title: 'Internet of Things Applications in Smart Cities: A Comprehensive Review',
            publicationDate: '2024-02-14',
            citationsCount: 7,
            venueId: '16',
            concepts: JSON.stringify([
                { display_name: 'Internet of Things', level: 0, score: 0.94 },
                { display_name: 'Smart cities', level: 1, score: 0.91 },
                { display_name: 'Urban technology', level: 2, score: 0.76 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2867890123',
            title: 'Biodiversity Conservation in Ethiopian Highlands: Challenges and Opportunities',
            publicationDate: '2023-06-08',
            citationsCount: 123,
            venueId: '2',
            concepts: JSON.stringify([
                { display_name: 'Biodiversity', level: 0, score: 0.97 },
                { display_name: 'Conservation biology', level: 1, score: 0.93 },
                { display_name: 'Ecosystem management', level: 2, score: 0.86 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3456789012',
            title: 'Gene Therapy Advances in Treatment of Sickle Cell Disease',
            publicationDate: '2024-03-20',
            citationsCount: 4,
            venueId: '18',
            concepts: JSON.stringify([
                { display_name: 'Gene therapy', level: 0, score: 0.98 },
                { display_name: 'Sickle cell disease', level: 1, score: 0.95 },
                { display_name: 'Molecular medicine', level: 2, score: 0.89 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2678901234',
            title: 'Social Media Impact on Political Participation in East Africa',
            publicationDate: '2023-05-16',
            citationsCount: 67,
            venueId: '1',
            concepts: JSON.stringify([
                { display_name: 'Political science', level: 0, score: 0.91 },
                { display_name: 'Social media', level: 1, score: 0.87 },
                { display_name: 'Democratic participation', level: 2, score: 0.83 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3567890123',
            title: 'Deep Learning for Medical Image Analysis: Chest X-ray Classification',
            publicationDate: '2024-01-18',
            citationsCount: 31,
            venueId: '19',
            concepts: JSON.stringify([
                { display_name: 'Deep learning', level: 0, score: 0.96 },
                { display_name: 'Medical imaging', level: 1, score: 0.92 },
                { display_name: 'Radiology', level: 2, score: 0.85 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2789012345',
            title: 'Microfinance and Women Empowerment in Rural Ethiopia',
            publicationDate: '2023-04-25',
            citationsCount: 145,
            venueId: '17',
            concepts: JSON.stringify([
                { display_name: 'Development economics', level: 0, score: 0.94 },
                { display_name: 'Microfinance', level: 1, score: 0.96 },
                { display_name: 'Women empowerment', level: 2, score: 0.89 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3678901234',
            title: 'Cybersecurity Threats in Financial Technology: African Perspectives',
            publicationDate: '2024-02-22',
            citationsCount: 11,
            venueId: '20',
            concepts: JSON.stringify([
                { display_name: 'Cybersecurity', level: 0, score: 0.95 },
                { display_name: 'Financial technology', level: 1, score: 0.88 },
                { display_name: 'Risk management', level: 2, score: 0.74 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2890123456',
            title: 'Language Preservation and Digital Documentation in Ethiopia',
            publicationDate: '2023-03-12',
            citationsCount: 92,
            venueId: '11',
            concepts: JSON.stringify([
                { display_name: 'Linguistics', level: 0, score: 0.93 },
                { display_name: 'Language preservation', level: 1, score: 0.97 },
                { display_name: 'Digital humanities', level: 2, score: 0.81 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3789012345',
            title: 'Nanotechnology Applications in Drug Delivery Systems',
            publicationDate: '2024-03-10',
            citationsCount: 6,
            venueId: '15',
            concepts: JSON.stringify([
                { display_name: 'Nanotechnology', level: 0, score: 0.97 },
                { display_name: 'Drug delivery', level: 1, score: 0.94 },
                { display_name: 'Pharmaceutical sciences', level: 2, score: 0.88 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2901234567',
            title: 'Soil Degradation and Conservation Strategies in Ethiopian Agriculture',
            publicationDate: '2023-02-28',
            citationsCount: 178,
            venueId: '8',
            concepts: JSON.stringify([
                { display_name: 'Soil science', level: 0, score: 0.95 },
                { display_name: 'Land degradation', level: 1, score: 0.92 },
                { display_name: 'Conservation agriculture', level: 2, score: 0.87 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3890123456',
            title: 'Virtual Reality in Medical Education and Training',
            publicationDate: '2024-01-25',
            citationsCount: 18,
            venueId: '12',
            concepts: JSON.stringify([
                { display_name: 'Virtual reality', level: 0, score: 0.96 },
                { display_name: 'Medical education', level: 1, score: 0.90 },
                { display_name: 'Simulation training', level: 2, score: 0.84 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2012345678',
            title: 'Economic Impact of COVID-19 on Ethiopian Small Businesses',
            publicationDate: '2022-11-15',
            citationsCount: 234,
            venueId: '14',
            concepts: JSON.stringify([
                { display_name: 'Economics', level: 0, score: 0.91 },
                { display_name: 'COVID-19', level: 1, score: 0.88 },
                { display_name: 'Small business', level: 2, score: 0.85 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W3901234567',
            title: 'Edge Computing for Real-Time Data Processing in IoT Networks',
            publicationDate: '2024-02-08',
            citationsCount: 9,
            venueId: '6',
            concepts: JSON.stringify([
                { display_name: 'Edge computing', level: 0, score: 0.95 },
                { display_name: 'Internet of Things', level: 1, score: 0.89 },
                { display_name: 'Real-time systems', level: 2, score: 0.82 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2123456789',
            title: 'Traditional Healing Practices and Medicinal Plants in Ethiopian Highlands',
            publicationDate: '2022-09-20',
            citationsCount: 187,
            venueId: '2',
            concepts: JSON.stringify([
                { display_name: 'Ethnobotany', level: 0, score: 0.94 },
                { display_name: 'Traditional medicine', level: 1, score: 0.96 },
                { display_name: 'Medicinal plants', level: 2, score: 0.98 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4012345678',
            title: 'Autonomous Vehicles and Transportation Infrastructure in Developing Countries',
            publicationDate: '2024-03-02',
            citationsCount: 5,
            venueId: '5',
            concepts: JSON.stringify([
                { display_name: 'Autonomous vehicles', level: 0, score: 0.93 },
                { display_name: 'Transportation engineering', level: 1, score: 0.87 },
                { display_name: 'Infrastructure development', level: 2, score: 0.79 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2234567890',
            title: 'Climate Change Adaptation Strategies for Ethiopian Pastoralists',
            publicationDate: '2022-07-08',
            citationsCount: 156,
            venueId: '3',
            concepts: JSON.stringify([
                { display_name: 'Climate adaptation', level: 0, score: 0.95 },
                { display_name: 'Pastoralism', level: 1, score: 0.92 },
                { display_name: 'Livelihood systems', level: 2, score: 0.86 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4123456789',
            title: 'Artificial Neural Networks for Protein Structure Prediction',
            publicationDate: '2024-01-12',
            citationsCount: 22,
            venueId: '18',
            concepts: JSON.stringify([
                { display_name: 'Neural networks', level: 0, score: 0.96 },
                { display_name: 'Protein structure', level: 1, score: 0.94 },
                { display_name: 'Computational biology', level: 2, score: 0.91 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2345678901',
            title: 'Social Enterprise Development in Post-Conflict Societies',
            publicationDate: '2022-05-22',
            citationsCount: 98,
            venueId: '1',
            concepts: JSON.stringify([
                { display_name: 'Social entrepreneurship', level: 0, score: 0.92 },
                { display_name: 'Post-conflict development', level: 1, score: 0.89 },
                { display_name: 'Peace building', level: 2, score: 0.84 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4234567890',
            title: 'Augmented Reality Applications in Archaeological Site Documentation',
            publicationDate: '2024-02-18',
            citationsCount: 3,
            venueId: '11',
            concepts: JSON.stringify([
                { display_name: 'Augmented reality', level: 0, score: 0.95 },
                { display_name: 'Archaeology', level: 1, score: 0.91 },
                { display_name: 'Cultural heritage', level: 2, score: 0.87 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2456789012',
            title: 'Renewable Energy Integration in Ethiopian Power Grid',
            publicationDate: '2022-04-10',
            citationsCount: 203,
            venueId: '5',
            concepts: JSON.stringify([
                { display_name: 'Renewable energy', level: 0, score: 0.97 },
                { display_name: 'Power systems', level: 1, score: 0.93 },
                { display_name: 'Grid integration', level: 2, score: 0.89 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4345678901',
            title: 'CRISPR Gene Editing Applications in African Crop Improvement',
            publicationDate: '2024-03-08',
            citationsCount: 1,
            venueId: '7',
            concepts: JSON.stringify([
                { display_name: 'CRISPR', level: 0, score: 0.98 },
                { display_name: 'Crop improvement', level: 1, score: 0.95 },
                { display_name: 'Plant genetics', level: 2, score: 0.92 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2567890123',
            title: 'Water Scarcity and Community Management Systems in Arid Regions',
            publicationDate: '2022-01-18',
            citationsCount: 167,
            venueId: '10',
            concepts: JSON.stringify([
                { display_name: 'Water management', level: 0, score: 0.94 },
                { display_name: 'Community governance', level: 1, score: 0.88 },
                { display_name: 'Arid environments', level: 2, score: 0.91 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4456789012',
            title: 'Digital Twins in Manufacturing Process Optimization',
            publicationDate: '2024-01-28',
            citationsCount: 14,
            venueId: '16',
            concepts: JSON.stringify([
                { display_name: 'Digital twins', level: 0, score: 0.96 },
                { display_name: 'Manufacturing', level: 1, score: 0.90 },
                { display_name: 'Process optimization', level: 2, score: 0.85 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2678901345',
            title: 'Indigenous Knowledge Systems and Modern Science Integration',
            publicationDate: '2021-12-05',
            citationsCount: 289,
            venueId: '13',
            concepts: JSON.stringify([
                { display_name: 'Indigenous knowledge', level: 0, score: 0.97 },
                { display_name: 'Knowledge systems', level: 1, score: 0.94 },
                { display_name: 'Science integration', level: 2, score: 0.86 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4567890123',
            title: 'Metaverse Technologies and Virtual Collaboration Platforms',
            publicationDate: '2024-02-25',
            citationsCount: 2,
            venueId: '4',
            concepts: JSON.stringify([
                { display_name: 'Metaverse', level: 0, score: 0.95 },
                { display_name: 'Virtual collaboration', level: 1, score: 0.88 },
                { display_name: 'Extended reality', level: 2, score: 0.81 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W2789012456',
            title: 'Food Security and Nutrition Interventions in Ethiopian Schools',
            publicationDate: '2021-10-14',
            citationsCount: 245,
            venueId: '9',
            concepts: JSON.stringify([
                { display_name: 'Food security', level: 0, score: 0.96 },
                { display_name: 'Child nutrition', level: 1, score: 0.93 },
                { display_name: 'School feeding programs', level: 2, score: 0.89 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            openalexId: 'W4678901234',
            title: 'Green Hydrogen Production and Storage Technologies',
            publicationDate: '2024-03-12',
            citationsCount: 0,
            venueId: '20',
            concepts: JSON.stringify([
                { display_name: 'Green hydrogen', level: 0, score: 0.98 },
                { display_name: 'Energy storage', level: 1, score: 0.91 },
                { display_name: 'Clean energy', level: 2, score: 0.87 }
            ]),
            createdAt: currentTime,
            updatedAt: currentTime,
        }
    ];

    await db.insert(works).values(sampleWorks);
    
    console.log('✅ Works seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});