import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { ideas, painPoints } from "@/db/schema";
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

        const { painPointId } = await req.json();

        if (!painPointId) {
            return NextResponse.json({ error: "Missing painPointId" }, { status: 400 });
        }

        // 1. Fetch Pain Point
        const [painPoint] = await db
            .select()
            .from(painPoints)
            .where(eq(painPoints.id, painPointId))
            .limit(1);

        if (!painPoint) {
            return NextResponse.json({ error: "Pain point not found" }, { status: 404 });
        }

        // 2. Call OpenAI
        const prompt = `
      Analyze this user pain point and generate a viable startup idea.
      
      Pain Point: "${painPoint.text}"
      Source: ${painPoint.source}
      
      Return a JSON object with the following fields:
      - title: A catchy startup name
      - oneLiner: A compelling one-sentence value prop
      - solution: A brief description of the product/solution (2-3 sentences)
      - monetization: How it makes money
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a startup idea generator. Output valid JSON only." },
                { role: "user", content: prompt },
            ],
            response_format: { type: "json_object" },
        });

        const content = completion.choices[0].message.content;
        if (!content) {
            throw new Error("No content from OpenAI");
        }

        const generated = JSON.parse(content);

        // 3. Save to DB
        const [newIdea] = await db
            .insert(ideas)
            .values({
                userId,
                painPointId,
                title: generated.title,
                oneLiner: generated.oneLiner,
                solution: generated.solution,
                monetization: generated.monetization,
                score: 0, // Initial score
            })
            .returning();

        return NextResponse.json(newIdea);
    } catch (error) {
        console.error("Generation error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
