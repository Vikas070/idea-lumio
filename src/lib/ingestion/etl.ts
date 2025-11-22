import { db } from "@/db";
import { painPoints } from "@/db/schema";
import { ScrapedPost } from "./scrapers/reddit";
import { eq } from "drizzle-orm";

export async function processAndSavePosts(posts: ScrapedPost[]) {
    let savedCount = 0;

    for (const post of posts) {
        // 1. Clean text (basic)
        const cleanText = `${post.title}\n\n${post.body}`.trim();

        // 2. Check for duplicates (simple check by source + text match or just source URL if unique)
        // For now, let's just check if the exact text exists to avoid re-adding
        const existing = await db
            .select()
            .from(painPoints)
            .where(eq(painPoints.text, cleanText))
            .limit(1);

        if (existing.length > 0) {
            console.log(`Skipping duplicate: ${post.title}`);
            continue;
        }

        // 3. Save to DB
        await db.insert(painPoints).values({
            source: post.source,
            text: cleanText,
            scoreSignals: {
                upvotes: post.score,
                comments: post.comments,
                url: post.url,
            },
            tags: [], // AI tagging to come later
        });

        console.log(`Saved: ${post.title}`);
        savedCount++;
    }

    return savedCount;
}
