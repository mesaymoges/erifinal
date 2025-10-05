import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getWorkDetail, openAlexIdToPath } from "@/lib/api";
import { PublishInsightButton } from "@/components/work/publish-insight-button";

export const revalidate = 86400; // Work detail daily per brief

export default async function WorkDetailPage({ params }: { params: { id: string } }) {
  const openalexId = decodeURIComponent(params.id);

  let work: Awaited<ReturnType<typeof getWorkDetail>> | null = null;
  let error = false;
  try {
    work = await getWorkDetail(openalexId);
  } catch {
    error = true;
  }

  if (error || !work) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-muted-foreground">We couldn't load this section. Please refresh. If the issue persists, contact support@dasesa.co.</p>
        <Link href="/works" className="underline">Back to works</Link>
      </div>
    );
  }

  const isNewThisYear = new Date(work.publication_date).getFullYear() === new Date().getFullYear();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-semibold">{work.title}</h1>

      {/* Admin: Publish Insight from this work */}
      <PublishInsightButton openalexId={work.openalex_id} />

      {/* Badges row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {isNewThisYear && (
          <Badge
            className="bg-[var(--new)] text-white hover:bg-[var(--new)] focus-visible:ring-offset-0"
            aria-label="New this week"
            title="New this week"
          >
            New this week
          </Badge>
        )}
        {work.is_oa && (
          <Badge
            className="bg-[var(--oa)] text-white hover:bg-[var(--oa)] focus-visible:ring-offset-0"
            aria-label="Open Access"
            title="Open Access: Freely available full text at the linked source."
          >
            Open Access
          </Badge>
        )}
      </div>

      {/* Submeta grid */}
      <div className="mt-4 grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <div>
          <span className="font-medium text-foreground">Publication date:</span>{" "}
          {new Date(work.publication_date).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
        </div>
        <div>
          <span className="font-medium text-foreground">Venue:</span> {work.host_venue ?? "—"}
        </div>
        <div>
          <span className="font-medium text-foreground">Citations:</span> {typeof work.cited_by_count === "number" ? work.cited_by_count : "—"}
        </div>
        <div>
          <span className="font-medium text-foreground">DOI:</span>{" "}
          {work.doi ? (
            <a className="underline underline-offset-4" href={`https://doi.org/${work.doi}`} target="_blank" rel="noopener noreferrer">
              {work.doi}
            </a>
          ) : (
            "—"
          )}
        </div>
        <div className="sm:col-span-2">
          <span className="font-medium text-foreground">Concepts:</span>{" "}
          {work.concepts && work.concepts.length > 0 ? (
            <span className="text-foreground">
              {work.concepts.slice(0, 10).map((c) => c.display_name).join(", ")}
            </span>
          ) : (
            "—"
          )}
        </div>
      </div>

      {/* Abstract */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Abstract</CardTitle>
        </CardHeader>
        <CardContent>
          {work.abstract_text ? (
            <p className="leading-relaxed text-muted-foreground">{work.abstract_text}</p>
          ) : (
            <p className="leading-relaxed text-muted-foreground">No abstract provided. We're working to add a plain-language summary soon.</p>
          )}
        </CardContent>
      </Card>

      {/* Links */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="text-muted-foreground">
            OpenAlex page:{" "}
            {work.openalex_id ? (
              <a className="underline underline-offset-4" href={work.openalex_id} target="_blank" rel="noopener noreferrer">
                View on OpenAlex
              </a>
            ) : (
              "—"
            )}
          </div>
          <div className="text-muted-foreground">
            Permalink in ERI:{" "}
            <Link className="underline underline-offset-4" href={`/works/${openAlexIdToPath(work.openalex_id)}`}>/works/{openAlexIdToPath(work.openalex_id)}</Link>
          </div>
        </CardContent>
      </Card>

      {/* Provenance */}
      <div className="mt-6 rounded-md border border-[var(--border)] bg-[var(--bg)] p-4 text-sm">
        <p className="text-muted-foreground">
          Indexed via OpenAlex. IDs: OpenAlex — {work.openalex_id}{work.doi ? `, DOI — ${work.doi}` : ""}.
        </p>
      </div>
    </div>
  );
}