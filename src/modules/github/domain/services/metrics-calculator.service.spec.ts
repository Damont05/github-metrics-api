/* eslint-disable prettier/prettier */
import { MetricsCalculatorService } from './metrics-calculator.service';
import { GithubRepo } from '../models/github-repo.model';

describe('MetricsCalculatorService', () => {
    let service: MetricsCalculatorService;

    beforeEach(() => {
        service = new MetricsCalculatorService();
    });

    it('should compute total stars correctly', () => {
        const repos: GithubRepo[] = [
            { name: 'repo-1', stars: 10, pushedAt: '2026-04-01T10:00:00Z' },
            { name: 'repo-2', stars: 5, pushedAt: '2026-04-05T10:00:00Z' },
        ];

        const result = service.compute(
            20,
            2,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.totalStars).toBe(15);
    });

    it('should compute followers to repos ratio rounded to 2 decimals', () => {
        const repos: GithubRepo[] = [];

        const result = service.compute(
            10,
            3,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.followersToReposRatio).toBe(3.33);
    });

    it('should return 0 ratio when public repos is 0', () => {
        const repos: GithubRepo[] = [];

        const result = service.compute(
            10,
            0,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.followersToReposRatio).toBe(0);
    });

    it('should return lastPushDaysAgo from most recent push', () => {
        const repos: GithubRepo[] = [
            { name: 'repo-1', stars: 1, pushedAt: '2026-04-01T00:00:00Z' },
            { name: 'repo-2', stars: 2, pushedAt: '2026-04-08T00:00:00Z' },
        ];

        const result = service.compute(
            10,
            2,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.lastPushDaysAgo).toBe(2);
    });

    it('should return null when there is no push activity', () => {
        const repos: GithubRepo[] = [
            { name: 'repo-1', stars: 1, pushedAt: null },
            { name: 'repo-2', stars: 2, pushedAt: null },
        ];

        const result = service.compute(
            10,
            2,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.lastPushDaysAgo).toBeNull();
    });

    it('should return zero stars and null activity for empty repos', () => {
        const repos: GithubRepo[] = [];

        const result = service.compute(
            10,
            0,
            repos,
            new Date('2026-04-10T00:00:00Z'),
        );

        expect(result.totalStars).toBe(0);
        expect(result.followersToReposRatio).toBe(0);
        expect(result.lastPushDaysAgo).toBeNull();
    });
});