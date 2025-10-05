"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PublishInsightButtonProps {
  openalexId: string;
}

export const PublishInsightButton = ({ openalexId }: PublishInsightButtonProps) => {
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleClick = async () => {
    setPending(true);
    setMsg(null);
    try {
      const res = await fetch("/api/stories/publish-from-work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ openalex_id: openalexId }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(j?.error ? `Failed: ${j.error}` : "Failed to publish insight");
      } else {
        setMsg("Insight published! It now appears on the Insights page.");
      }
    } catch (e: any) {
      setMsg(e?.message || "Network error");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mt-4 flex items-center gap-3">
      <Button onClick={handleClick} disabled={pending} className="h-9">
        {pending ? "Publishing…" : "Publish Insight"}
      </Button>
      {msg ? <span className="text-sm text-muted-foreground">{msg}</span> : null}
    </div>
  );
};