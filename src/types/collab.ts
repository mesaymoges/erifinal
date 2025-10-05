export type PairCategory = "ET-ET" | "ET-INT" | "INT-INT";

export interface PairRow {
  inst_a: string;
  inst_b: string;
  inst_a_name: string;
  inst_b_name: string;
  inst_a_cc: string | null;
  inst_b_cc: string | null;
  pair_category: PairCategory;
  coauthored_works_raw: number;
  strength_frac_recency: number;
  jaccard: number | null;
  cosine: number | null;
}

export interface PairSeriesPoint {
  month: string; // YYYY-MM-01
  frac_works: number;
  raw: number;
}

export interface PairSeries {
  series: PairSeriesPoint[];
}

export interface TopMoverItem {
  inst_a: string;
  inst_b: string;
  inst_a_name: string;
  inst_b_name: string;
  delta: number; // curr - prev
  pct: number | null; // delta / prev (if prev>0)
  curr: number;
  prev: number;
}