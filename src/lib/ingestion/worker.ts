import { fetchRedditPosts } from "./scrapers/reddit";
import { processAndSavePosts } from "./etl";

export async function runIngestion() {
    console.log("Starting ingestion...");

    // 1. Fetch from Reddit (Mock)
    console.log("Fetching from Reddit...");
    const redditPosts = await fetchRedditPosts();
    console.log(`Fetched ${redditPosts.length} posts from Reddit.`);

    // 2. Process and Save
    console.log("Processing and saving...");
    const savedCount = await processAndSavePosts(redditPosts);

    console.log(`Ingestion complete. Saved ${savedCount} new pain points.`);
}
