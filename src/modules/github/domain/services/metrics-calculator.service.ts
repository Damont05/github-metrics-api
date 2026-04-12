/* eslint-disable prettier/prettier */
import { GithubRepo } from '../models/github-repo.model';
import { Metrics } from '../models/metrics.model';

export class MetricsCalculatorService {
    compute(
        followers: number,
        publicRepos: number,
        repos: GithubRepo[],
        now: Date = new Date(),
    ): Metrics {
        const totalStars = this.computeTotalStars(repos);
        const followersToReposRatio = this.computeFollowersToReposRatio(
            followers,
            publicRepos,
        );
        const lastPushDaysAgo = this.computeLastPushDaysAgo(repos, now);

        return {
            totalStars,
            followersToReposRatio,
            lastPushDaysAgo,
        };
    }

    private computeTotalStars(repos: GithubRepo[]): number {
        return repos.reduce((total, repo) => total + repo.stars, 0);
    }

    private computeFollowersToReposRatio(
        followers: number,
        publicRepos: number,
    ): number {
        if (publicRepos === 0) {
            return 0;
        }

        const ratio = followers / publicRepos;
        return Math.round((ratio + Number.EPSILON) * 100) / 100;
    }

    private computeLastPushDaysAgo(
        repos: GithubRepo[],
        now: Date,
    ): number | null {
        const pushedDates = repos
            .map((repo) => repo.pushedAt)
            .filter((value): value is string => value !== null)
            .map((value) => new Date(value))
            .filter((date) => !Number.isNaN(date.getTime()));

        if (pushedDates.length === 0) {
            return null;
        }

        const latestPush = new Date(
            Math.max(...pushedDates.map((date) => date.getTime())),
        );

        const diffInMs = now.getTime() - latestPush.getTime();
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

        return diffInDays;
    }
}