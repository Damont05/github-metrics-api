/* eslint-disable prettier/prettier */
export interface Metrics {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number | null;
}

export interface MetricsResponse {
    username: string;
    metrics: Metrics;
}