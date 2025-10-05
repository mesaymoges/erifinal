import { NextRequest, NextResponse } from 'next/server';

function getCurrentWeekDates() {
  const now = new Date();
  const currentDay = now.getUTCDay();
  const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
  
  const weekStart = new Date(now);
  weekStart.setUTCDate(now.getUTCDate() - daysFromMonday);
  weekStart.setUTCHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
  weekEnd.setUTCHours(23, 59, 59, 999);
  
  return {
    week_start_date: weekStart.toISOString().split('T')[0],
    week_end_date: weekEnd.toISOString().split('T')[0]
  };
}

export async function GET(request: NextRequest) {
  try {
    const currentWeekDates = getCurrentWeekDates();
    
    // For now, always return current week dates
    // TODO: Check database when connection is stable
    return NextResponse.json(currentWeekDates);
  } catch (error) {
    console.error('GET /api/weekly/snapshot error:', error);
    const fallbackDates = getCurrentWeekDates();
    return NextResponse.json(fallbackDates);
  }
}