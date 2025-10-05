import { NextResponse } from "next/server";
import OpenAI from "openai";

type ReqBody = {
  title: string;
  abstract: string;
  discipline?: string;
  work_id?: string;
  read_url?: string;
};

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  try {
    const { title, abstract, discipline }: ReqBody = await req.json();
    const sanitizedTitle = sanitizeTitle(title);

    // Fallback if no key/abstract
    if (!client || !abstract) {
      return NextResponse.json({
        headline: makeFallbackHeadline(sanitizedTitle, discipline),
        dek: makeFallbackDek(abstract),
        summary: makeFallbackSummary(abstract),
      });
    }

    const prompt = `
You are a newsroom editor. Given a research paper title and abstract, write:
1) A short, plain-English, punchy news headline (max 85 chars, no quotes).
2) A one-sentence dek (<= 180 chars) explaining what the authors did and found.
3) A 3-sentence summary (key takeaway, what was done, why it matters).

Discipline: ${discipline || "General"}
Title: ${sanitizedTitle}
Abstract:
${stripTags(abstract)}

Return JSON with keys: headline, dek, summary.
`.trim();

    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
    });

    const text = resp.choices[0]?.message?.content ?? "";
    const json = tryParseJsonFromText(text) || {
      headline: makeFallbackHeadline(sanitizedTitle, discipline),
      dek: makeFallbackDek(abstract),
      summary: makeFallbackSummary(abstract),
    };

    json.headline = (json.headline || "").slice(0, 85);
    json.dek = (json.dek || "").slice(0, 180);

    return NextResponse.json(json);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed" }, { status: 500 });
  }
}

/* ---------------- helpers ---------------- */

function stripTags(s: string) {
  return (s || "").replace(/<[^>]*>/g, " ");
}

function sanitizeTitle(t: string) {
  return stripTags(t || "")
    .replace(/^\s*abstract[:\-\s]*/i, "")
    .replace(/\babstract\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function firstSentence(s: string) {
  const txt = stripTags(s || "").trim();
  const m = txt.match(/(.+?[.!?])(\s|$)/);
  return m ? m[1] : txt;
}

function makeFallbackHeadline(title: string, disc?: string) {
  return disc ? `${title} — ${disc}` : title;
}

function makeFallbackDek(abs: string) {
  return firstSentence(abs).slice(0, 180);
}

function makeFallbackSummary(abs: string) {
  const txt = stripTags(abs || "").trim();
  if (!txt) return "";
  const parts = txt.split(/(?<=[.!?])\s+/).slice(0, 3);
  return parts.join(" ");
}

function tryParseJsonFromText(s: string) {
  try {
    const m = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (m) return JSON.parse(m[1]);
    if (s.trim().startsWith("{")) return JSON.parse(s);
  } catch {}
  return null;
}
