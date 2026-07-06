import Anthropic from "@anthropic-ai/sdk";
import Groq from "groq-sdk";

type Provider = "groq" | "anthropic";

function pickProvider(): Provider {
  const p = (process.env.LLM_PROVIDER || "").toLowerCase();
  if (p === "groq" || p === "anthropic") return p;
  if (process.env.GROQ_API_KEY) return "groq";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return "groq";
}

export const PROVIDER: Provider = pickProvider();

export const MODEL =
  process.env.LLM_MODEL ||
  (PROVIDER === "groq"
    ? "llama-3.3-70b-versatile"
    : "claude-sonnet-4-6");

let groqClient: Groq | null = null;
let anthropicClient: Anthropic | null = null;

function getGroq(): Groq {
  if (groqClient) return groqClient;
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY missing");
  groqClient = new Groq({ apiKey: key });
  return groqClient;
}

function getAnthropic(): Anthropic {
  if (anthropicClient) return anthropicClient;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY missing");
  anthropicClient = new Anthropic({ apiKey: key });
  return anthropicClient;
}

export type ChatRequest = {
  system: string;
  user: string;
  maxTokens?: number;
  jsonMode?: boolean;
};

export async function chat(req: ChatRequest): Promise<string> {
  const maxTokens = req.maxTokens ?? 800;

  if (PROVIDER === "groq") {
    const client = getGroq();
    const res = await client.chat.completions.create({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: req.user },
      ],
      ...(req.jsonMode ? { response_format: { type: "json_object" } } : {}),
    });
    return res.choices[0]?.message?.content ?? "";
  }

  const client = getAnthropic();
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: req.system,
    messages: [{ role: "user", content: req.user }],
  });
  return msg.content
    .filter((b: any) => b.type === "text")
    .map((b: any) => b.text)
    .join("\n");
}
