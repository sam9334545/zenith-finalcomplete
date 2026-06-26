export interface GroqCompletionOptions {
  model?: string;
  messages: Array<{ role: string; content: string }>;
  max_tokens?: number;
}

export async function createGroqChatCompletion(options: GroqCompletionOptions): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY || "";
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not defined");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model || "llama3-70b-8192",
      messages: options.messages,
      max_tokens: options.max_tokens ?? 600,
      temperature: 0.7,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from Groq API");
  }

  return content.trim();
}
