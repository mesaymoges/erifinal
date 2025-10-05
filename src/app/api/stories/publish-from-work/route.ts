import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

// Lazily create clients at request time to avoid build-time env validation

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE;
    if (!supabaseUrl || !/^https?:\/\//.test(supabaseUrl) || !supabaseServiceRole) {
      return NextResponse.json(
        { error: "Server misconfigured: missing or invalid Supabase env vars" },
        { status: 500 }
      );
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRole, {
      auth: { persistSession: false },
    });

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const { openalex_id } = await req.json();
    if (!openalex_id) {
      return NextResponse.json({ error: "openalex_id required" }, { status: 400 });
    }

    // Fetch the work
    const { data: work, error: werr } = await supabase
      .from("works")
      .select(
        "openalex_id, title, abstract_text, publication_date, host_venue, is_oa, cited_by_count, concepts"
      )
      .eq("openalex_id", openalex_id)
      .single();

    if (werr || !work) {
      return NextResponse.json({ error: "work not found" }, { status: 404 });
    }

    // Summarize the abstract for a general audience
    const concept =
      Array.isArray(work.concepts) && work.concepts.length
        ? (work.concepts[0] as any)?.display_name
        : null;

    const prompt = `
You are a science communicator writing for an Ethiopian general audience (policy makers, students, public).
Write a clear, neutral, jargon-free news brief about the study below.

Constraints:
- 120–160 words
- Start with the main finding or usefulness
- Explain why it matters for Ethiopia (if relevant)
- Avoid heavy math and acronyms; if used, explain them
- Tone: factual, accessible, not clickbait
- No citations or references

Title: ${work.title || "Untitled"}
Field: ${concept || "General science"}
Venue: ${work.host_venue || "Unknown"}
Abstract:
${work.abstract_text || "No abstract provided."}
`;

    const { choices } = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a professional science writer." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 400,
    });

    const summary = choices?.[0]?.message?.content?.trim();
    if (!summary) {
      return NextResponse.json({ error: "summary failed" }, { status: 500 });
    }

    // Ensure cover (uses existing generator & cache)
    const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const coverResp = await fetch(
      `${site}/api/cover/${encodeURIComponent(openalex_id)}`,
      { cache: "no-store" }
    );
    const coverJson = coverResp.ok ? await coverResp.json() : null;

    // Insert story
    const headline = work.title?.length > 140 ? work.title.slice(0, 137) + "…" : work.title;

    const { data: story, error: serr } = await supabase
      .from("stories")
      .insert({
        openalex_id,
        lang: "en",
        headline,
        summary_public: summary,
        is_featured: false,
        status: "published",
        cover_url: coverJson?.url || null,
      })
      .select("*")
      .single();

    if (serr) {
      return NextResponse.json({ error: serr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, story });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "server error" }, { status: 500 });
  }
}