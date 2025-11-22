"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Loader2, Sparkles } from "lucide-react";

interface PainPoint {
    id: number;
    text: string;
    source: string;
    scoreSignals: any;
}

export function PainPointCard({ painPoint }: { painPoint: PainPoint }) {
    const [loading, setLoading] = useState(false);
    const [idea, setIdea] = useState<any>(null);
    const [score, setScore] = useState<any>(null);
    const [scoring, setScoring] = useState(false);

    const generateIdea = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/generate", {
                method: "POST",
                body: JSON.stringify({ painPointId: painPoint.id }),
            });
            const data = await res.json();
            if (res.ok) {
                setIdea(data);
            } else {
                alert(data.error || "Failed to generate idea");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const evaluateIdea = async () => {
        if (!idea?.id) return;
        setScoring(true);
        try {
            const res = await fetch("/api/score", {
                method: "POST",
                body: JSON.stringify({ ideaId: idea.id }),
            });
            const data = await res.json();
            if (res.ok) {
                setScore(data);
            } else {
                alert(data.error || "Failed to score idea");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        } finally {
            setScoring(false);
        }
    };

    return (
        <div className="rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 capitalize">
                    {painPoint.source}
                </span>
            </div>

            <p className="mb-6 text-lg font-medium text-foreground">
                "{painPoint.text}"
            </p>

            {!idea ? (
                <button
                    onClick={generateIdea}
                    disabled={loading}
                    className={cn(
                        "flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
                        loading && "opacity-50 cursor-not-allowed"
                    )}
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Sparkles className="h-4 w-4" />
                            Generate Startup Idea
                        </>
                    )}
                </button>
            ) : (
                <div className="mt-4 rounded-lg border bg-muted/50 p-4">
                    <h3 className="mb-1 text-lg font-bold text-primary">{idea.title}</h3>
                    <p className="mb-2 text-sm italic text-muted-foreground">
                        {idea.oneLiner}
                    </p>
                    <div className="space-y-2 text-sm">
                        <p>
                            <strong>Solution:</strong> {idea.solution}
                        </p>
                        <p>
                            <strong>Monetization:</strong> {idea.monetization}
                        </p>
                    </div>

                    {/* Scoring Section */}
                    <div className="mt-4 border-t pt-4">
                        {!score ? (
                            <button
                                onClick={evaluateIdea}
                                disabled={scoring}
                                className="text-xs font-medium text-blue-600 hover:underline"
                            >
                                {scoring ? "Analyzing..." : "Evaluate Viability"}
                            </button>
                        ) : (
                            <div className="rounded bg-white p-3 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-gray-700">Viability Score</span>
                                    <span className={cn(
                                        "text-lg font-bold",
                                        score.score >= 70 ? "text-green-600" : score.score >= 40 ? "text-yellow-600" : "text-red-600"
                                    )}>
                                        {score.score}/100
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-gray-500">{score.rationale}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
