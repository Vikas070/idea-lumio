import { db } from "@/db";
import { painPoints } from "@/db/schema";
import { desc } from "drizzle-orm";
import { PainPointCard } from "@/components/pain-point-card";
import { UserButton } from "@clerk/nextjs";

export default async function Dashboard() {
    const posts = await db
        .select()
        .from(painPoints)
        .orderBy(desc(painPoints.createdAt));

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="sticky top-0 z-10 border-b bg-white px-6 py-4 shadow-sm">
                <div className="mx-auto flex max-w-5xl items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900">CoFounder.AI</h1>
                    <UserButton afterSignOutUrl="/" />
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-5xl px-6 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Pain Points Feed</h2>
                    <p className="mt-2 text-gray-600">
                        Discover real problems people are complaining about. Click "Generate" to find a solution.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {posts.map((post) => (
                        <PainPointCard key={post.id} painPoint={post} />
                    ))}
                </div>

                {posts.length === 0 && (
                    <div className="rounded-lg border border-dashed p-12 text-center">
                        <p className="text-gray-500">No pain points found yet.</p>
                        <p className="text-sm text-gray-400">Run the ingestion script to populate this feed.</p>
                    </div>
                )}
            </main>
        </div>
    );
}
