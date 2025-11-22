import Stripe from "stripe";

// Use a dummy key for build time if the env var is missing
// This prevents the build from crashing if the user hasn't set up Stripe yet
const apiKey = process.env.STRIPE_SECRET_KEY || "sk_test_dummy";

export const stripe = new Stripe(apiKey, {
    apiVersion: "2025-01-27.acacia" as any, // Using the version that matches the installed library types
    typescript: true,
});
