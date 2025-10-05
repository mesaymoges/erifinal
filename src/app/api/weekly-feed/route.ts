import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 1800; // 30m cache for weekly feed / rankings

function getCurrentISOWeek(): { start: Date; end: Date } {
  const now = new Date();
  const currentDay = now.getUTCDay();
  const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
  
  const weekStart = new Date(now);
  weekStart.setUTCDate(now.getUTCDate() - daysFromMonday);
  weekStart.setUTCHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
  weekEnd.setUTCHours(23, 59, 59, 999);
  
  return { start: weekStart, end: weekEnd };
}

function getISOWeekFromDate(date: Date): { start: Date; end: Date } {
  const currentDay = date.getUTCDay();
  const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
  
  const weekStart = new Date(date);
  weekStart.setUTCDate(date.getUTCDate() - daysFromMonday);
  weekStart.setUTCHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
  weekEnd.setUTCHours(23, 59, 59, 999);
  
  return { start: weekStart, end: weekEnd };
}

function formatWeekLabel(start: Date, end: Date): string {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const startDay = start.getUTCDate();
  const endDay = end.getUTCDate();
  const startMonth = months[start.getUTCMonth()];
  const endMonth = months[end.getUTCMonth()];
  const year = end.getUTCFullYear();
  
  if (startMonth === endMonth) {
    return `${startDay}–${endDay} ${endMonth} ${year}`;
  } else {
    return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${year}`;
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("page_size") || 24)));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const supabase = createSupabaseServer();

    // Try current ISO week first - get available columns from weekly_feed
    const currentWeek = getCurrentISOWeek();
    const currentWeekStartISO = currentWeek.start.toISOString().slice(0, 10);
    const currentWeekEndISO = currentWeek.end.toISOString().slice(0, 10);

    const { data: currentWeekData, error: currentWeekError } = await supabase
      .from("weekly_feed")
      .select("openalex_id, title, abstract_text, publication_date, host_venue, is_oa, cited_by_count")
      .gte("publication_date", currentWeekStartISO)
      .lte("publication_date", currentWeekEndISO)
      .order("publication_date", { ascending: false })
      .order("cited_by_count", { ascending: false })
      .range(from, to);

    if (!currentWeekError && currentWeekData && currentWeekData.length > 0) {
      // Try to enrich with concepts and authorships from works table
      const enrichedData = await Promise.all(
        currentWeekData.map(async (item: any) => {
          const { data: workData } = await supabase
            .from("works")
            .select("concepts, authorships")
            .eq("openalex_id", item.openalex_id)
            .single();
          
          return {
            ...item,
            concepts: workData?.concepts || null,
            authorships: workData?.authorships || null,
          };
        })
      );

      // Current week has data
      return NextResponse.json({
        week: {
          start: currentWeek.start.toISOString(),
          end: currentWeek.end.toISOString(),
          label: formatWeekLabel(currentWeek.start, currentWeek.end),
          recentFallback: false
        },
        items: enrichedData
      }, { status: 200 });
    }

    // Fallback to most recent week with data
    const { data: recentRecord, error: recentError } = await supabase
      .from("weekly_feed")
      .select("publication_date")
      .order("publication_date", { ascending: false })
      .limit(1);

    if (recentError || !recentRecord || recentRecord.length === 0) {
      return NextResponse.json({ week: null, items: [] }, { status: 200 });
    }

    const recentDate = new Date(recentRecord[0].publication_date);
    const recentWeek = getISOWeekFromDate(recentDate);
    const recentWeekStartISO = recentWeek.start.toISOString().slice(0, 10);
    const recentWeekEndISO = recentWeek.end.toISOString().slice(0, 10);

    const { data: recentWeekData, error: recentWeekDataError } = await supabase
      .from("weekly_feed")
      .select("openalex_id, title, abstract_text, publication_date, host_venue, is_oa, cited_by_count")
      .gte("publication_date", recentWeekStartISO)
      .lte("publication_date", recentWeekEndISO)
      .order("publication_date", { ascending: false })
      .order("cited_by_count", { ascending: false })
      .range(from, to);

    if (recentWeekDataError) {
      return NextResponse.json({ week: null, items: [] }, { status: 200 });
    }

    // Try to enrich with concepts and authorships from works table
    const enrichedRecentData = await Promise.all(
      (recentWeekData || []).map(async (item: any) => {
        const { data: workData } = await supabase
          .from("works")
          .select("concepts, authorships")
          .eq("openalex_id", item.openalex_id)
          .single();
        
        return {
          ...item,
          concepts: workData?.concepts || null,
          authorships: workData?.authorships || null,
        };
      })
    );

    return NextResponse.json({
      week: {
        start: recentWeek.start.toISOString(),
        end: recentWeek.end.toISOString(),
        label: formatWeekLabel(recentWeek.start, recentWeek.end),
        recentFallback: true
      },
      items: enrichedRecentData
    }, { status: 200 });

  } catch {
    // Graceful fallback to avoid UI error state
    return NextResponse.json({ week: null, items: [] }, { status: 200 });
  }
}