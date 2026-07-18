import { google } from "@ai-sdk/google";
import { streamText, generateText } from "ai";
import { AIAction, SYSTEM_PROMPTS, buildUserPrompt } from "@/lib/ai/prompts";

export const runtime = "edge";
export const maxDuration = 30;

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json(
      {
        error:
          "AI is not configured. Add GOOGLE_GENERATIVE_AI_API_KEY to your environment to enable the writing assistant. Everything else works without it.",
      },
      { status: 503 }
    );
  }

  let body: { action?: AIAction; payload?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { action, payload } = body;
  if (!action || !(action in SYSTEM_PROMPTS)) {
    return Response.json({ error: "Unknown AI action." }, { status: 400 });
  }

  const system = SYSTEM_PROMPTS[action];
  const prompt = buildUserPrompt(action, payload);

  // Gemini thinking models spend hidden reasoning tokens from the same maxTokens
  // budget, which can truncate output mid-sentence. These are short copywriting
  // tasks — disable thinking for speed, cost, and predictable output length.
  const providerOptions = {
    google: { thinkingConfig: { thinkingBudget: 0 } },
  };

  try {
    // Keyword extraction returns structured JSON, so it is not streamed.
    if (action === "extract-keywords") {
      const { text } = await generateText({
        model: google(MODEL),
        system,
        prompt,
        maxTokens: 1500,
        temperature: 0.2,
        providerOptions,
      });
      const jsonStart = text.indexOf("[");
      const jsonEnd = text.lastIndexOf("]");
      if (jsonStart === -1 || jsonEnd === -1) throw new Error("Malformed keyword response");
      const keywords = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
      return Response.json({ keywords });
    }

    const result = streamText({
      model: google(MODEL),
      system,
      prompt,
      maxTokens: 1000,
      temperature: 0.7,
      providerOptions,
    });

    return result.toTextStreamResponse();
  } catch (err) {
    console.error("AI route error:", err);
    return Response.json(
      { error: "The AI service is temporarily unavailable. Your resume is unaffected — try again in a moment." },
      { status: 502 }
    );
  }
}
