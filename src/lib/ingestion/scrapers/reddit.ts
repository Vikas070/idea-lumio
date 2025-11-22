export interface ScrapedPost {
    source: "reddit";
    title: string;
    body: string;
    url: string;
    score: number;
    comments: number;
}

export async function fetchRedditPosts(): Promise<ScrapedPost[]> {
    // Mock data for now
    return [
        {
            source: "reddit",
            title: "I hate how hard it is to find a co-founder",
            body: "I have so many ideas but no technical skills. I wish there was a tinder for co-founders.",
            url: "https://reddit.com/r/startups/comments/123/hate_finding_cofounder",
            score: 150,
            comments: 45,
        },
        {
            source: "reddit",
            title: "Why is AWS billing so complicated?",
            body: "I just got a $500 bill for a service I thought was free. We need a simpler cloud wrapper.",
            url: "https://reddit.com/r/aws/comments/456/billing_complicated",
            score: 300,
            comments: 120,
        },
        {
            source: "reddit",
            title: "Meal prep takes too much time",
            body: "I spend 4 hours every Sunday cooking. Someone needs to automate this.",
            url: "https://reddit.com/r/cooking/comments/789/meal_prep_sucks",
            score: 80,
            comments: 20,
        },
    ];
}
