type CloudflareResponse = {
  success?: boolean;
  result?: {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
  };
  errors?: Array<{ message?: string }>;
};

export function getCloudflareCredentials():
  | { accountId: string; apiToken: string }
  | null {
  const accountId =
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.CLOUDFARE_ACCOUNT_ID;
  const apiToken =
    process.env.CLOUDFLARE_API_TOKEN ||
    process.env.CLOUDFARE_API_TOKEN;
  return accountId && apiToken ? { accountId, apiToken } : null;
}

export function parseCloudflareResponse(body: unknown): string {
  if (!body || typeof body !== "object") {
    throw new Error("Cloudflare AI returned an invalid response");
  }
  const response = body as CloudflareResponse;
  if (response.success === false) {
    const message = response.errors?.[0]?.message;
    throw new Error(
      message ? `Cloudflare AI error: ${message}` : "Cloudflare AI request failed",
    );
  }
  const responseText = response.result?.response;
  if (typeof responseText === "string") {
    const text = responseText.trim();
    const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return fenced ? fenced[1].trim() : text;
  }
  if (responseText && typeof responseText === "object") {
    return JSON.stringify(responseText);
  }
  const choiceText = response.result?.choices?.[0]?.message?.content;
  if (typeof choiceText === "string") {
    const text = choiceText.trim();
    const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return fenced ? fenced[1].trim() : text;
  }
  if (responseText === undefined && choiceText === undefined) {
    throw new Error("Cloudflare AI returned no text response");
  }
  throw new Error("Cloudflare AI returned an invalid text response");
}

export async function requestCloudflareText(
  prompt: string,
  maxTokens: number,
): Promise<string> {
  const credentials = getCloudflareCredentials();
  if (!credentials) {
    throw new Error("Cloudflare AI credentials are not configured");
  }

  const model =
    process.env.CLOUDFLARE_AI_MODEL ||
    "@cf/meta/llama-3.1-8b-instruct-fast";
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(credentials.accountId)}/ai/run/${model}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${credentials.apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        max_tokens: maxTokens,
      }),
    },
  );
  const body = await response.json();
  if (!response.ok) {
    throw new Error(
      `Cloudflare AI request failed (${response.status})`,
    );
  }
  return parseCloudflareResponse(body);
}
