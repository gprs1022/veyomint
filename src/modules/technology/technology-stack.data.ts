export type TechnologyMarqueeItem = {
  name: string;
  iconSrc: string;
};

export type TechnologyMarqueeCategory = "engineering" | "ai";

function techToolIcon(slug: string, category: TechnologyMarqueeCategory): string {
  return `/marketing/technology/tools/categories/${category}/${slug}.svg`;
}

/** Software engineering marquee — left scroll, 28s (see globals.css). */
export const TECHNOLOGY_ENGINEERING_PILLS: TechnologyMarqueeItem[] = [
  { name: "TypeScript", iconSrc: techToolIcon("typescript", "engineering") },
  { name: "Next.js", iconSrc: techToolIcon("nextjs", "engineering") },
  { name: "PostgreSQL", iconSrc: techToolIcon("postgresql", "engineering") },
  { name: "Prisma", iconSrc: techToolIcon("prisma", "engineering") },
  { name: "Flutter", iconSrc: techToolIcon("flutter", "engineering") },
  { name: "Kotlin", iconSrc: techToolIcon("kotlin", "engineering") },
  { name: "Node.js", iconSrc: techToolIcon("nodejs", "engineering") },
  { name: "REST APIs", iconSrc: techToolIcon("rest-apis", "engineering") },
  { name: "CI/CD", iconSrc: techToolIcon("cicd", "engineering") },
  { name: "Shopify", iconSrc: techToolIcon("shopify", "engineering") },
  { name: "WordPress", iconSrc: techToolIcon("wordpress", "engineering") },
];

/** AI & automation marquee — right scroll, 34s. */
export const TECHNOLOGY_AI_PILLS: TechnologyMarqueeItem[] = [
  { name: "Prompt engineering", iconSrc: techToolIcon("prompt-engineering", "ai") },
  { name: "RAG", iconSrc: techToolIcon("rag", "ai") },
  { name: "LLM workflows", iconSrc: techToolIcon("llm-workflows", "ai") },
  { name: "Embeddings", iconSrc: techToolIcon("embeddings", "ai") },
  { name: "Guardrails", iconSrc: techToolIcon("guardrails", "ai") },
  { name: "Claude", iconSrc: techToolIcon("claude", "ai") },
  { name: "Gemini", iconSrc: techToolIcon("gemini", "ai") },
  { name: "OpenAI APIs", iconSrc: techToolIcon("openai", "ai") },
  { name: "LangChain", iconSrc: techToolIcon("langchain", "ai") },
  { name: "n8n", iconSrc: techToolIcon("n8n", "ai") },
  { name: "Computer vision", iconSrc: techToolIcon("computer-vision", "ai") },
  { name: "Human-in-the-loop", iconSrc: techToolIcon("human-in-the-loop", "ai") },
];