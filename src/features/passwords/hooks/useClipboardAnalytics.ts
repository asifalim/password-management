import React, { useState, useEffect, useCallback } from 'react';
import { getClipboardHistory, type ClipboardOperation } from '../../../shared/lib/clipboard';

interface ClipboardAnalytics {
  totalOperations: number;
  successfulOperations: number;
  failedOperations: number;
  successRate: number;
  averageOperationTime: number;
  peakUsage: number;
  dailyAverage: number;
  mostCopiedContent?: string;
  mostUsedTime?: string;
  recentOperations?: ClipboardOperation[];
}

interface UseClipboardAnalyticsReturn {
  analytics: ClipboardAnalytics;
  isLoading: boolean;
  error: string | null;
  refreshAnalytics: () => void;
}

export function useClipboardAnalytics(): UseClipboardAnalyticsReturn {
  const [analytics, setAnalytics] = useState<ClipboardAnalytics>({
    totalOperations: 0,
    successfulOperations: 0,
    failedOperations: 0,
    successRate: 0,
    averageOperationTime: 0,
    peakUsage: 0,
    dailyAverage: 0,
    mostCopiedContent: undefined,
    mostUsedTime: undefined,
    recentOperations: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateAnalytics = useCallback(() => {
    setIsLoading(true);
    setError(null);

    try {
      const history = getClipboardHistory();

      const totalOperations = history.length;
      const successfulOperations = history.filter(op => op.success).length;
      const failedOperations = totalOperations - successfulOperations;
      const successRate = totalOperations > 0 ? (successfulOperations / totalOperations) * 100 : 0;

      const operationTimes = history.map(op => {
        const now = Date.now();
        return now - op.timestamp;
      });
      const averageOperationTime = operationTimes.length > 0 
        ? operationTimes.reduce((sum, time) => sum + time, 0) / operationTimes.length 
        : 0;

      const operationsPerHour = history.reduce((acc, op) => {
        const hour = new Date(op.timestamp).toISOString().split('T')[1].split(':')[0];
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const peakUsage = Object.values(operationsPerHour).length > 0
        ? Math.max(...Object.values(operationsPerHour))
        : 0;

      const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
      const recentOperations = history.filter(op => op.timestamp > oneDayAgo);
      const dailyAverage = recentOperations.length;

      const contentCounts: Record<string, number> = {};
      history.forEach(op => {
        if (op.contentLength) {
          contentCounts[op.contentLength] = (contentCounts[op.contentLength] || 0) + 1;
        }
      });

      const mostCopiedContent = Object.entries(contentCounts).length > 0
        ? Object.entries(contentCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0]
        : undefined;

      const hourCounts: Record<string, number> = {};
      history.forEach(op => {
        const hour = new Date(op.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', hour12: false });
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });

      const mostUsedTime = Object.entries(hourCounts).length > 0
        ? Object.entries(hourCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0]
        : undefined;

      setAnalytics({
        totalOperations,
        successfulOperations,
        failedOperations,
        successRate,
        averageOperationTime,
        peakUsage,
        dailyAverage,
        mostCopiedContent,
        mostUsedTime,
        recentOperations: history.slice(0, 10),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate analytics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAnalytics = useCallback(() => {
    calculateAnalytics();
  }, [calculateAnalytics]);

  useEffect(() => {
    calculateAnalytics();

    const interval = setInterval(calculateAnalytics, 60000);

    return () => clearInterval(interval);
  }, [calculateAnalytics]);

  return {
    analytics,
    isLoading,
    error,
    refreshAnalytics,
  };
}
