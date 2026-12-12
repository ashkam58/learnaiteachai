import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

const PRIVATE = ["/dashboard", "/teach", "/my", "/login", "/setup", "/api/"];

/** Search and AI-answer crawlers that fetch pages to cite them. Named so the intent is explicit. */
const SEARCH_AND_ANSWER_BOTS = ["Googlebot", "Bingbot", "Applebot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "DuckDuckBot"];

/** Crawlers that collect pages to train AI models. Allowed unless BLOCK_AI_TRAINING=1 at build time. */
const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"];

export default function robots(): MetadataRoute.Robots {
  const blockTraining = process.env.BLOCK_AI_TRAINING === "1";
  return {
    rules: [
      { userAgent: SEARCH_AND_ANSWER_BOTS, allow: "/", disallow: PRIVATE },
      blockTraining ? { userAgent: TRAINING_BOTS, disallow: "/" } : { userAgent: TRAINING_BOTS, allow: "/", disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
