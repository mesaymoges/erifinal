import { db } from '@/db';
import { worksAuthors } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleWorkAuthorships = [
        // Ethiopian context research - heavily Ethiopian authors
        { workId: 1, authorId: 1, createdAt: currentTime },
        { workId: 1, authorId: 3, createdAt: currentTime },
        { workId: 1, authorId: 7, createdAt: currentTime },
        
        { workId: 2, authorId: 2, createdAt: currentTime },
        { workId: 2, authorId: 5, createdAt: currentTime },
        
        { workId: 3, authorId: 4, createdAt: currentTime },
        { workId: 3, authorId: 8, createdAt: currentTime },
        { workId: 3, authorId: 12, createdAt: currentTime },
        { workId: 3, authorId: 15, createdAt: currentTime },
        
        { workId: 4, authorId: 6, createdAt: currentTime },
        { workId: 4, authorId: 9, createdAt: currentTime },
        
        { workId: 5, authorId: 10, createdAt: currentTime },
        { workId: 5, authorId: 11, createdAt: currentTime },
        { workId: 5, authorId: 13, createdAt: currentTime },
        
        // Mixed Ethiopian-international collaborations
        { workId: 6, authorId: 1, createdAt: currentTime },
        { workId: 6, authorId: 16, createdAt: currentTime },
        { workId: 6, authorId: 19, createdAt: currentTime },
        
        { workId: 7, authorId: 3, createdAt: currentTime },
        { workId: 7, authorId: 5, createdAt: currentTime },
        { workId: 7, authorId: 22, createdAt: currentTime },
        
        { workId: 8, authorId: 7, createdAt: currentTime },
        { workId: 8, authorId: 18, createdAt: currentTime },
        
        { workId: 9, authorId: 14, createdAt: currentTime },
        { workId: 9, authorId: 20, createdAt: currentTime },
        { workId: 9, authorId: 25, createdAt: currentTime },
        
        { workId: 10, authorId: 2, createdAt: currentTime },
        { workId: 10, authorId: 17, createdAt: currentTime },
        
        // High-impact international collaborations
        { workId: 11, authorId: 16, createdAt: currentTime },
        { workId: 11, authorId: 18, createdAt: currentTime },
        { workId: 11, authorId: 21, createdAt: currentTime },
        { workId: 11, authorId: 24, createdAt: currentTime },
        
        { workId: 12, authorId: 17, createdAt: currentTime },
        { workId: 12, authorId: 19, createdAt: currentTime },
        { workId: 12, authorId: 23, createdAt: currentTime },
        
        { workId: 13, authorId: 20, createdAt: currentTime },
        { workId: 13, authorId: 22, createdAt: currentTime },
        
        { workId: 14, authorId: 25, createdAt: currentTime },
        
        { workId: 15, authorId: 16, createdAt: currentTime },
        { workId: 15, authorId: 21, createdAt: currentTime },
        { workId: 15, authorId: 24, createdAt: currentTime },
        
        // More Ethiopian-focused research
        { workId: 16, authorId: 4, createdAt: currentTime },
        { workId: 16, authorId: 6, createdAt: currentTime },
        { workId: 16, authorId: 8, createdAt: currentTime },
        
        { workId: 17, authorId: 9, createdAt: currentTime },
        { workId: 17, authorId: 11, createdAt: currentTime },
        
        { workId: 18, authorId: 12, createdAt: currentTime },
        { workId: 18, authorId: 13, createdAt: currentTime },
        { workId: 18, authorId: 15, createdAt: currentTime },
        
        { workId: 19, authorId: 1, createdAt: currentTime },
        { workId: 19, authorId: 14, createdAt: currentTime },
        
        { workId: 20, authorId: 2, createdAt: currentTime },
        { workId: 20, authorId: 10, createdAt: currentTime },
        { workId: 20, authorId: 7, createdAt: currentTime },
        
        // More mixed collaborations
        { workId: 21, authorId: 3, createdAt: currentTime },
        { workId: 21, authorId: 18, createdAt: currentTime },
        { workId: 21, authorId: 20, createdAt: currentTime },
        
        { workId: 22, authorId: 5, createdAt: currentTime },
        { workId: 22, authorId: 17, createdAt: currentTime },
        
        { workId: 23, authorId: 8, createdAt: currentTime },
        { workId: 23, authorId: 12, createdAt: currentTime },
        { workId: 23, authorId: 23, createdAt: currentTime },
        { workId: 23, authorId: 25, createdAt: currentTime },
        
        { workId: 24, authorId: 6, createdAt: currentTime },
        { workId: 24, authorId: 19, createdAt: currentTime },
        
        { workId: 25, authorId: 11, createdAt: currentTime },
        { workId: 25, authorId: 13, createdAt: currentTime },
        { workId: 25, authorId: 21, createdAt: currentTime },
        
        // Additional international research
        { workId: 26, authorId: 16, createdAt: currentTime },
        { workId: 26, authorId: 22, createdAt: currentTime },
        { workId: 26, authorId: 24, createdAt: currentTime },
        
        { workId: 27, authorId: 18, createdAt: currentTime },
        { workId: 27, authorId: 25, createdAt: currentTime },
        
        { workId: 28, authorId: 17, createdAt: currentTime },
        { workId: 28, authorId: 19, createdAt: currentTime },
        { workId: 28, authorId: 23, createdAt: currentTime },
        
        { workId: 29, authorId: 20, createdAt: currentTime },
        { workId: 29, authorId: 21, createdAt: currentTime },
        
        { workId: 30, authorId: 16, createdAt: currentTime },
        { workId: 30, authorId: 24, createdAt: currentTime },
        
        // Final Ethiopian and mixed works
        { workId: 31, authorId: 4, createdAt: currentTime },
        { workId: 31, authorId: 9, createdAt: currentTime },
        { workId: 31, authorId: 15, createdAt: currentTime },
        
        { workId: 32, authorId: 1, createdAt: currentTime },
        { workId: 32, authorId: 22, createdAt: currentTime },
        
        { workId: 33, authorId: 7, createdAt: currentTime },
        { workId: 33, authorId: 14, createdAt: currentTime },
        { workId: 33, authorId: 18, createdAt: currentTime },
        
        { workId: 34, authorId: 2, createdAt: currentTime },
        { workId: 34, authorId: 10, createdAt: currentTime },
        
        { workId: 35, authorId: 16, createdAt: currentTime },
        { workId: 35, authorId: 17, createdAt: currentTime },
        { workId: 35, authorId: 25, createdAt: currentTime },
        
        { workId: 36, authorId: 3, createdAt: currentTime },
        { workId: 36, authorId: 5, createdAt: currentTime },
        { workId: 36, authorId: 11, createdAt: currentTime },
        { workId: 36, authorId: 21, createdAt: currentTime },
        
        { workId: 37, authorId: 6, createdAt: currentTime },
        { workId: 37, authorId: 19, createdAt: currentTime },
        
        { workId: 38, authorId: 8, createdAt: currentTime },
        { workId: 38, authorId: 12, createdAt: currentTime },
        { workId: 38, authorId: 23, createdAt: currentTime },
        
        { workId: 39, authorId: 13, createdAt: currentTime },
        { workId: 39, authorId: 20, createdAt: currentTime },
        { workId: 39, authorId: 24, createdAt: currentTime },
        
        { workId: 40, authorId: 15, createdAt: currentTime },
        { workId: 40, authorId: 9, createdAt: currentTime },
    ];

    await db.insert(worksAuthors).values(sampleWorkAuthorships);
    
    console.log('✅ Works-authors relationships seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});