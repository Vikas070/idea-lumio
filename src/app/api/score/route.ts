import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { ideas, scores } from "@/db/schema";
import { eq } from "drizzle-orm";
import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { ideaId } = await req.json();

        if (!ideaId) {
            return NextResponse.json({ error: "Missing ideaId" }, { status: 400 });
        }

        // 1. Fetch Idea
        const [idea] = await db
            .select()
            .from(ideas)
            .where(eq(ideas.id, ideaId))
            .limit(1);

        if (!idea) {
            return NextResponse.json({ error: "Idea not found" }, { status: 404 });
        }

        // 2. Call OpenAI for Scoring
        const prompt = `
      Evaluate this startup idea on a scale of 0-100 based on:
      1. Market Need (Pain Point intensity)
      2. Feasibility (Can it be built?)
      3. Monetization Potential
      
      Idea: ${idea.title} - ${idea.oneLiner}
      Solution: ${idea.solution}
      Monetization: ${idea.monetization}
      
      Return a JSON object with:
      - score: number (0-100)
      - rationale: string (brief explanation of the score)
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a VC analyst. Output valid JSON only." },
                { role: "user", content: prompt },
            ],
            response_format: { type: "json_object" },
        });

        const content = completion.choices[0].message.content;
        if (!content) {
            throw new Error("No content from OpenAI");
        }

        const evaluation = JSON.parse(content);

        // 3. Save Score
        await db.insert(scores).values({
            ideaId: idea.id,
            scoreValue: evaluation.score,
            rationale: evaluation.rationale,
        });

        // 4. Update Idea with latest score
        await db
            .update(ideas)
            .set({ score: evaluation.score })
            .where(eq(ideas.id, ideaId));

        return NextResponse.json(evaluation);
    } catch (error) {
        console.error("Scoring error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
