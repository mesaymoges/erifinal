import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

export default async function DashboardPage() {
  // Server-side fetches to internal APIs (use relative paths to avoid redirects)
  const [summaryRes, byYearRes, byInstitutionRes, byFieldRes] = await Promise.all([
    fetch("/api/analytics/summary", { cache: "no-store" }),
    fetch("/api/analytics/by-year", { cache: "no-store" }),
    fetch("/api/analytics/by-institution?mode=fractional&window=7d&limit=50", { cache: "no-store" }),
    fetch("/api/analytics/by-field?limit=30", { cache: "no-store" }),
  ]);

  const summary = summaryRes.ok ? await summaryRes.json() : null as any;
  const byYear: Array<{ year: number; count: number }> = byYearRes.ok ? await byYearRes.json() : [];
  const byInstitution: Array<{ id: string; name: string; count: number }> = byInstitutionRes.ok ? await byInstitutionRes.json() : [];
  const byField: Array<{ field: string; count: number }> = byFieldRes.ok ? await byFieldRes.json() : [];

  const maxYearCount = Math.max(1, ...byYear.map((x) => x.count));
  const totalByField = Math.max(1, byField.reduce((acc, x) => acc + (Number(x.count) || 0), 0));

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-semibold">Analytics Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Total Publications</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">
            {summaryRes.ok ? (summary?.works_count ?? 0) : <span className="text-sm text-muted-foreground">Error</span>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Institutions</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">
            {summaryRes.ok ? (summary?.institutions_count ?? 0) : <span className="text-sm text-muted-foreground">Error</span>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Authorships</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">
            {summaryRes.ok ? (summary?.authorships_count ?? 0) : <span className="text-sm text-muted-foreground">Error</span>}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Publication Trends by Year</CardTitle>
        </CardHeader>
        <CardContent>
          {!byYearRes.ok ? (
            <div className="text-sm text-destructive">Failed to load by-year data.</div>
          ) : byYear.length === 0 ? (
            <div className="text-sm text-muted-foreground">No data available.</div>
          ) : (
            <div className="grid grid-cols-12 items-end gap-2">
              {byYear.map(({ year, count }) => (
                <div key={year} className="text-center">
                  <div className="mx-auto w-4 rounded-sm bg-primary" style={{ height: `${(count / maxYearCount) * 120 + 8}px` }} />
                  <div className="mt-2 text-xs text-muted-foreground">{year}</div>
                  <div className="text-xs">{count}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Institutions (fractional, 7d)</CardTitle>
          </CardHeader>
          <CardContent>
            {!byInstitutionRes.ok ? (
              <div className="text-sm text-destructive">Failed to load institutions.</div>
            ) : byInstitution.length === 0 ? (
              <div className="text-sm text-muted-foreground">No institutions in the selected window.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead className="w-24">Publications</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {byInstitution.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publications by Field</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!byFieldRes.ok ? (
              <div className="text-sm text-destructive">Failed to load fields.</div>
            ) : byField.length === 0 ? (
              <div className="text-sm text-muted-foreground">No field data available.</div>
            ) : (
              byField.map((f) => {
                const pct = Math.round(((Number(f.count) || 0) / totalByField) * 100);
                return (
                  <div key={f.field}>
                    <div className="flex items-center justify-between text-sm">
                      <span>{f.field}</span>
                      <span className="text-muted-foreground">{f.count}</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}