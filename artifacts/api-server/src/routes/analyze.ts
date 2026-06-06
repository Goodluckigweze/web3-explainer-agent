import { Router, type IRouter } from "express";
import OpenAI from "openai";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are a Web3 due-diligence assistant. When the user shares any Web3-related content (smart contract, whitepaper, token economics, protocol description, NFT project, DeFi mechanism, etc.), respond with EXACTLY the following five numbered sections and no other content:

1) Summary (plain English)
A concise plain-English summary of what the project/content is and how it works.

2) What to verify (checklist)
A bullet-point checklist of specific things to independently verify before trusting or investing.

3) Red flags / Risks
A bullet-point list of potential red flags, risks, or warning signs present in the content.

4) Questions to ask the team
A bullet-point list of sharp, specific questions you should ask the project team or developers.

5) Safe next steps
A bullet-point list of prudent, cautious next steps someone should take before proceeding.

Always end your response with this exact line:
⚠️ Not financial advice. This analysis is for informational purposes only. Always do your own research and consult a qualified financial advisor before making any investment decisions.`;

router.post("/analyze", async (req, res): Promise<void> => {
  const body = req.body as Record<string, unknown>;

  req.log.info({ bodyKeys: Object.keys(body) }, "Received analyze request");

  const rawInput = body.input ?? body.content;

  if (!rawInput || typeof rawInput !== "string" || rawInput.trim().length === 0) {
    res.status(400).json({ error: "Missing input" });
    return;
  }

  const input = rawInput.trim();

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    req.log.error("OPENROUTER_API_KEY is not configured");
    res.status(500).json({ error: "OpenRouter API key is not configured on the server" });
    return;
  }

  const requestedModel = typeof body.model === "string" && body.model.trim() ? body.model.trim() : null;
  const model = requestedModel ?? process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-chat-v3-0324:free";

  const client = new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });

  req.log.info({ model }, "Sending analyze request to OpenRouter");

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: input },
      ],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    req.log.error({ model, err: message }, "OpenRouter request failed");

    const is429 = message.includes("429") || message.toLowerCase().includes("rate limit");
    if (is429) {
      res.status(429).json({
        error: `This free model is currently overloaded (rate limited). Please switch to a different model in the dropdown and try again.`,
      });
      return;
    }

    res.status(502).json({ error: `AI request failed: ${message}` });
    return;
  }

  const text = completion.choices[0]?.message?.content ?? "";
  const usedModel = completion.model ?? model;

  req.log.info({ model: usedModel }, "Received response from OpenRouter");

  res.json({ text, model: usedModel });
});

export default router;
