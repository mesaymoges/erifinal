import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTopAuthors, openAlexIdToPath, type TopAuthor } from "@/lib/api";

export const revalidate = 3600;

export default async function AuthorDetailPage({ params }: { params: { id: string } }) {
  const authorId = decodeURIComponent(params.id);

  let rows: TopAuthor[] = [];
  let error = false;
  try {
    rows = await getTopAuthors(100);
  } catch {
    error = true;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-muted-foreground">Failed to load author data.</p>
        <Link href="/rankings/authors" className="underline">Back to authors</Link>
      </div>
    );
  }

  const author = rows.find((a) => a.author_id === authorId) || null;

  if (!author) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-muted-foreground">Author not found.</p>
        <Link href="/rankings/authors" className="underline">Back to authors</Link>
      </div>
    );
  }

  const initials = (author.display_name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-lg font-semibold">
          {initials}
        </div>
        <div>
          <h1 className="text-3xl font-semibold">{author.display_name}</h1>
          <div className="mt-1 text-sm text-muted-foreground">
            OpenAlex: {" "}
            <a href={author.author_id} target="_blank" rel="noopener noreferrer" className="underline">
              View profile
            </a>
          </div>
        </div>
        <div className="mt-4 sm:ml-auto sm:mt-0">
          <Link href="/rankings/authors" className="underline">Back to authors</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Fractional works (24m)</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {typeof author.fractional_works === "number" ? author.fractional_works.toFixed(2) : "—"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Weighted citations (24m)</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {typeof author.weighted_citations === "number" ? author.weighted_citations.toFixed(0) : "—"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Composite score</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {typeof author.composite_score === "number" ? author.composite_score.toFixed(2) : "—"}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Publications</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Publications list will appear here once the API exposes author works. For now, visit OpenAlex.
          </p>
          <div className="mt-3 text-xs text-muted-foreground">
            Metrics • <Badge variant="outline">24m</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 rounded-md border border-[var(--border)] bg-[var(--bg)] p-4 text-sm">
        <p className="text-muted-foreground">
          Source: OpenAlex aggregated metrics. Permalink: {" "}
          <Link className="underline underline-offset-4" href={`/authors/${openAlexIdToPath(author.author_id)}`}>
            /authors/{openAlexIdToPath(author.author_id)}
          </Link>
        </p>
      </div>
    </div>
  );
}