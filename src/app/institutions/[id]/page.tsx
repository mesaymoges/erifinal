import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getUniversityRankings, getUniversityWeekly, openAlexIdToPath, type WeeklyWork, type UniversityRanking } from "@/lib/api";

export const revalidate = 86400; // Institution page daily per brief

export default async function InstitutionDetailPage({ params }: { params: { id: string } }) {
  const institutionId = decodeURIComponent(params.id);

  let header: Pick<UniversityRanking, "display_name" | "weekly_rank"> | null = null;
  let works: WeeklyWork[] = [];
  let error = false;

  try {
    // Try to find institution display name from rankings (first 50)
    const rankings = await getUniversityRankings(50, 1);
    const found = rankings.find((r) => r.institution_id === institutionId) || null;
    if (found) header = { display_name: found.display_name, weekly_rank: found.weekly_rank };
  } catch {
    // ignore header error; we'll still try to render works
  }

  try {
    works = await getUniversityWeekly(institutionId, 1, 24);
  } catch {
    error = true;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-muted-foreground">Failed to load institution data.</p>
        <Link href="/institutions" className="underline">Back to institutions</Link>
      </div>
    );
  }

  const displayName = header?.display_name || institutionId;
  const initials = displayName.split(" ").map((w) => w[0]).slice(0, 2).join("");

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded bg-secondary text-lg font-semibold">
          {initials || "?"}
        </div>
        <div>
          <h1 className="text-3xl font-semibold">{displayName}</h1>
          {typeof header?.weekly_rank === "number" ? (
            <div className="text-sm text-muted-foreground">Weekly rank #{header.weekly_rank}</div>
          ) : null}
        </div>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Weekly Works</CardTitle>
        </CardHeader>
        <CardContent>
          {works.length === 0 ? (
            <p className="text-muted-foreground">No works listed yet.</p>
          ) : (
            <ul className="space-y-4">
              {works.map((w) => (
                <li key={w.openalex_id} className="border-b pb-4 last:border-none last:pb-0">
                  <Link href={`/works/${openAlexIdToPath(w.openalex_id)}`} className="font-medium underline-offset-4 hover:underline">{w.title}</Link>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {new Date(w.publication_date).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
                    {w.host_venue ? ` • ${w.host_venue}` : ""}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {typeof w.cited_by_count === "number" && <span>Citations: {w.cited_by_count}</span>}
                    {w.is_oa ? (
                      <Badge variant="secondary" className="bg-[var(--oa)]/10 text-[var(--oa)]">OA</Badge>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}