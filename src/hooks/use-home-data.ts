"use client";

import { useState, useEffect } from 'react';

export interface HomeData {
  featuredNews: any[];
  metrics: any;
  topAuthors: any[];
  topInstitutions: any[];
  topArticles: any[];
  topJournals: any[];
  topCollaborations: any[];
  retractions: any[];
  timestamp: number;
  cached?: boolean;
  cacheAge?: number;
  stale?: boolean;
}

/**
 * Client-side hook for homepage data with caching
 * Fetches all homepage sections in one request
 */
export function useHomeData(refreshKey?: number) {
  const [data, setData] = useState<HomeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/home-data');
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const homeData = await response.json();
        
        if (mounted) {
          setData(homeData);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to fetch'));
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  return { data, isLoading, error };
}