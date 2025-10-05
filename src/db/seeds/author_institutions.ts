import { db } from '@/db';
import { authorInstitutions } from '@/db/schema';

async function main() {
    const sampleAuthorInstitutions = [
        // Ethiopian authors with Ethiopian institutions (current positions)
        {
            authorId: 1,
            institutionId: 1, // Addis Ababa University
            startDate: new Date('2018-09-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 2,
            institutionId: 2, // Jimma University
            startDate: new Date('2020-02-15').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 3,
            institutionId: 3, // Hawassa University
            startDate: new Date('2019-08-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 4,
            institutionId: 4, // Bahir Dar University
            startDate: new Date('2021-01-10').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 5,
            institutionId: 5, // Mekelle University
            startDate: new Date('2017-09-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 6,
            institutionId: 6, // Haramaya University
            startDate: new Date('2019-07-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 7,
            institutionId: 7, // Arba Minch University
            startDate: new Date('2020-09-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 8,
            institutionId: 8, // Debre Markos University
            startDate: new Date('2018-01-15').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },

        // Ethiopian authors - past positions at Ethiopian institutions
        {
            authorId: 1,
            institutionId: 3, // Hawassa University (previous position)
            startDate: new Date('2015-09-01').toISOString().split('T')[0],
            endDate: new Date('2018-08-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 2,
            institutionId: 1, // Addis Ababa University (previous position)
            startDate: new Date('2017-02-01').toISOString().split('T')[0],
            endDate: new Date('2020-01-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 4,
            institutionId: 5, // Mekelle University (previous position)
            startDate: new Date('2018-09-01').toISOString().split('T')[0],
            endDate: new Date('2020-12-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 6,
            institutionId: 2, // Jimma University (previous position)
            startDate: new Date('2016-01-01').toISOString().split('T')[0],
            endDate: new Date('2019-06-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },

        // Ethiopian authors with international visiting positions/collaborations
        {
            authorId: 9,
            institutionId: 1, // Addis Ababa University (current)
            startDate: new Date('2019-03-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 9,
            institutionId: 10, // Harvard University (visiting researcher)
            startDate: new Date('2022-01-15').toISOString().split('T')[0],
            endDate: new Date('2022-12-15').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 10,
            institutionId: 4, // Bahir Dar University (current)
            startDate: new Date('2018-07-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 10,
            institutionId: 12, // University of Oxford (collaboration)
            startDate: new Date('2021-06-01').toISOString().split('T')[0],
            endDate: new Date('2021-11-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 11,
            institutionId: 7, // Arba Minch University (current)
            startDate: new Date('2020-10-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 11,
            institutionId: 14, // University of Toronto (visiting scholar)
            startDate: new Date('2023-01-01').toISOString().split('T')[0],
            endDate: new Date('2023-06-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 12,
            institutionId: 8, // Debre Markos University (current)
            startDate: new Date('2019-01-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 13,
            institutionId: 5, // Mekelle University (current)
            startDate: new Date('2021-03-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 13,
            institutionId: 11, // MIT (postdoc)
            startDate: new Date('2019-09-01').toISOString().split('T')[0],
            endDate: new Date('2021-02-28').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 14,
            institutionId: 6, // Haramaya University (current)
            startDate: new Date('2020-05-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 15,
            institutionId: 2, // Jimma University (current)
            startDate: new Date('2018-11-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },

        // International authors with international institutions (current positions)
        {
            authorId: 16,
            institutionId: 9, // Stanford University
            startDate: new Date('2020-08-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 17,
            institutionId: 10, // Harvard University
            startDate: new Date('2019-01-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 18,
            institutionId: 11, // MIT
            startDate: new Date('2021-07-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 19,
            institutionId: 12, // University of Oxford
            startDate: new Date('2018-10-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 20,
            institutionId: 13, // University of Cambridge
            startDate: new Date('2020-02-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 21,
            institutionId: 14, // University of Toronto
            startDate: new Date('2019-09-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 22,
            institutionId: 15, // Australian National University
            startDate: new Date('2021-03-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },

        // International authors - career progression and past positions
        {
            authorId: 16,
            institutionId: 11, // MIT (previous position)
            startDate: new Date('2017-09-01').toISOString().split('T')[0],
            endDate: new Date('2020-07-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 17,
            institutionId: 13, // University of Cambridge (previous position)
            startDate: new Date('2015-01-01').toISOString().split('T')[0],
            endDate: new Date('2018-12-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 18,
            institutionId: 9, // Stanford University (postdoc)
            startDate: new Date('2019-01-01').toISOString().split('T')[0],
            endDate: new Date('2021-06-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 19,
            institutionId: 14, // University of Toronto (previous position)
            startDate: new Date('2016-08-01').toISOString().split('T')[0],
            endDate: new Date('2018-09-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 20,
            institutionId: 10, // Harvard University (previous position)
            startDate: new Date('2017-07-01').toISOString().split('T')[0],
            endDate: new Date('2020-01-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 21,
            institutionId: 12, // University of Oxford (PhD)
            startDate: new Date('2015-10-01').toISOString().split('T')[0],
            endDate: new Date('2019-08-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 22,
            institutionId: 13, // University of Cambridge (previous position)
            startDate: new Date('2018-02-01').toISOString().split('T')[0],
            endDate: new Date('2021-02-28').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 23,
            institutionId: 11, // MIT (current)
            startDate: new Date('2020-01-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 23,
            institutionId: 15, // Australian National University (previous)
            startDate: new Date('2017-03-01').toISOString().split('T')[0],
            endDate: new Date('2019-12-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 24,
            institutionId: 12, // University of Oxford (current)
            startDate: new Date('2021-09-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 24,
            institutionId: 9, // Stanford University (previous)
            startDate: new Date('2018-08-01').toISOString().split('T')[0],
            endDate: new Date('2021-08-31').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 25,
            institutionId: 15, // Australian National University (current)
            startDate: new Date('2019-07-01').toISOString().split('T')[0],
            endDate: null,
            createdAt: new Date().toISOString(),
        },
        {
            authorId: 25,
            institutionId: 14, // University of Toronto (previous)
            startDate: new Date('2016-09-01').toISOString().split('T')[0],
            endDate: new Date('2019-06-30').toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
        },
    ];

    await db.insert(authorInstitutions).values(sampleAuthorInstitutions);
    
    console.log('✅ Author institutions seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});