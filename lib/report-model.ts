import "server-only";

import { synopsisKeepsEvidence } from "./report-brief";

const DEFAULT_URL = "http://127.0.0.1:11434/v1/chat/completions";

function loopbackUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host !== "localhost" && host !== "127.0.0.1" && host !== "::1") return null;
  return url;
}

/**
 * Rephrase a synopsis with the operator's local model.
 * Unset CSMON_REPORT_MODEL keeps the sourced text. A failed or unfaithful rewrite does too.
 * Recommended model: Qwen2.5 7B Instruct (`qwen2.5:7b-instruct`) via Ollama on this machine.
 */
export async function rephraseSynopsis(synopsis: string): Promise<{ text: string; model: string | null }> {
  const model = process.env.CSMON_REPORT_MODEL?.trim();
  if (!model || !synopsis.trim()) return { text: synopsis, model: null };
  const url = loopbackUrl(process.env.CSMON_REPORT_MODEL_URL?.trim() || DEFAULT_URL);
  if (!url) return { text: synopsis, model: null };
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You rewrite a situation-report synopsis so it reads as one introduction. Use only facts already in the synopsis. Keep every CVE id, source name, count, and date. Do not add likelihood, cause, intent, recommendations, or names that are not already written. Return only the rewritten synopsis.",
          },
          { role: "user", content: synopsis },
        ],
      }),
    });
    if (!response.ok) return { text: synopsis, model: null };
    const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const rewrite = data.choices?.[0]?.message?.content ?? "";
    if (!synopsisKeepsEvidence(rewrite, synopsis)) return { text: synopsis, model: null };
    return { text: rewrite.replace(/\s+/g, " ").trim(), model };
  } catch {
    return { text: synopsis, model: null };
  }
}
