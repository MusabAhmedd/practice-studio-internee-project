import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aggregate,
  firstSuccessful,
  meanScore,
  validateWithRetry,
} from "../lib/rubric";
import {
  getCloudflareCredentials,
  parseCloudflareResponse,
} from "../lib/cloudflare-ai";
import { evaluationSchema } from "../lib/schemas";
const item = {
  scores: { correctness: 8, depth: 6, clarity: 7, structure: 5, relevance: 9 },
  strengths: ["Clear"],
  weaknesses: ["More detail"],
  idealOutline: ["Explain"],
  tip: "Use an example.",
};
test("mean and aggregation", () => {
  assert.equal(meanScore(item), 7);
  assert.equal(aggregate([item, item]).overall, 7);
  assert.equal(aggregate([item, item]).subscores.correctness, 8);
  assert.throws(() => aggregate([]));
});
test("scores and output are schema validated", () => {
  assert.equal(
    evaluationSchema.safeParse({
      ...item,
      scores: { ...item.scores, depth: 11 },
    }).success,
    false,
  );
  assert.equal(
    evaluationSchema.safeParse({ ...item, extra: 1 }).success,
    false,
  );
});
test("Cloudflare responses are normalized", () => {
  assert.equal(
    parseCloudflareResponse({
      success: true,
      result: { response: '```json\n{"ok":true}\n```' },
    }),
    '{"ok":true}',
  );
  assert.equal(
    parseCloudflareResponse({
      success: true,
      result: { response: { ok: true } },
    }),
    '{"ok":true}',
  );
  assert.throws(
    () =>
      parseCloudflareResponse({
        success: false,
        errors: [{ message: "Unavailable" }],
      }),
    /Unavailable/,
  );
});
test("Cloudflare credential aliases are accepted", () => {
  const priorCorrect = process.env.CLOUDFLARE_ACCOUNT_ID;
  const priorToken = process.env.CLOUDFLARE_API_TOKEN;
  const priorLegacy = process.env.CLOUDFARE_ACCOUNT_ID;
  const priorLegacyToken = process.env.CLOUDFARE_API_TOKEN;
  delete process.env.CLOUDFLARE_ACCOUNT_ID;
  delete process.env.CLOUDFLARE_API_TOKEN;
  process.env.CLOUDFARE_ACCOUNT_ID = "account";
  process.env.CLOUDFARE_API_TOKEN = "token";
  assert.deepEqual(getCloudflareCredentials(), {
    accountId: "account",
    apiToken: "token",
  });
  if (priorCorrect === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID;
  else process.env.CLOUDFLARE_ACCOUNT_ID = priorCorrect;
  if (priorToken === undefined) delete process.env.CLOUDFLARE_API_TOKEN;
  else process.env.CLOUDFLARE_API_TOKEN = priorToken;
  if (priorLegacy === undefined) delete process.env.CLOUDFARE_ACCOUNT_ID;
  else process.env.CLOUDFARE_ACCOUNT_ID = priorLegacy;
  if (priorLegacyToken === undefined) delete process.env.CLOUDFARE_API_TOKEN;
  else process.env.CLOUDFARE_API_TOKEN = priorLegacyToken;
});
test("malformed JSON is retried and validated", async () => {
  let calls = 0;
  const result = await validateWithRetry(
    async () => {
      calls++;
      return calls === 1 ? "{bad" : JSON.stringify(item);
    },
    async () => {},
  );
  assert.equal(calls, 2);
  assert.deepEqual(result, item);
});
test("transient provider errors are retried", async () => {
  let calls = 0;
  const result = await validateWithRetry(
    async () => {
      calls++;
      if (calls === 1)
        throw new Error(
          "[GoogleGenerativeAI Error]: [503 Service Unavailable] This model is currently experiencing high demand.",
        );
      return JSON.stringify(item);
    },
    async () => {},
  );
  assert.equal(calls, 2);
  assert.deepEqual(result, item);
});
test("first successful provider wins", async () => {
  const result = await firstSuccessful([
    new Promise<string>((resolve) =>
      setTimeout(() => resolve("slow"), 30),
    ),
    Promise.resolve("fast"),
  ]);
  assert.equal(result, "fast");
});
test("provider race times out", async () => {
  await assert.rejects(
    firstSuccessful(
      [new Promise<string>((resolve) => setTimeout(() => resolve("late"), 30))],
      5,
    ),
    /AI providers unavailable/,
  );
});
test("rejects persistently invalid output after three calls", async () => {
  let calls = 0;
  await assert.rejects(
    validateWithRetry(
      async () => {
        calls++;
        return "{}";
      },
      async () => {},
    ),
    /invalid evaluation/,
  );
  assert.equal(calls, 3);
});
