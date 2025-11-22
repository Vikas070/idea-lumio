import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: text("id").primaryKey(), // Clerk ID
    email: text("email").notNull(),
    stripeCustomerId: text("stripe_customer_id"),
    subscriptionStatus: text("subscription_status").default("free"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const painPoints = pgTable("pain_points", {
    id: serial("id").primaryKey(),
    source: text("source").notNull(), // reddit, g2, etc.
    text: text("text").notNull(),
    tags: jsonb("tags"), // Array of strings
    scoreSignals: jsonb("score_signals"), // Metadata about popularity
    createdAt: timestamp("created_at").defaultNow(),
});

export const ideas = pgTable("ideas", {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => users.id),
    painPointId: integer("pain_point_id").references(() => painPoints.id),
    title: text("title").notNull(),
    oneLiner: text("one_liner").notNull(),
    solution: text("solution").notNull(),
    monetization: text("monetization").notNull(),
    score: integer("score"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const scores = pgTable("scores", {
    id: serial("id").primaryKey(),
    ideaId: integer("idea_id").references(() => ideas.id),
    scoreValue: integer("score_value").notNull(),
    rationale: text("rationale"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const favorites = pgTable("favorites", {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => users.id),
    ideaId: integer("idea_id").references(() => ideas.id),
    createdAt: timestamp("created_at").defaultNow(),
});
