/* eslint-disable prettier/prettier */
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'http';
import request, { type Response as SupertestResponse } from 'supertest';
import { AppModule } from '../src/app.module';
import { GITHUB_PORT, CACHE_PORT } from '../src/common/constants/injection-tokens';
import type { GithubPort } from '../src/modules/github/domain/ports/github.port';
import type { CachePort } from '../src/modules/github/domain/ports/cache.port';

interface MetricsResponseBody {
    username: string;
    metrics: {
        totalStars: number;
        followersToReposRatio: number;
        lastPushDaysAgo: number | null;
    };
}

describe('MetricsController (e2e)', () => {
    let app: INestApplication;
    let httpServer: Server;

    const githubPortMock: GithubPort = {
        getUser: jest.fn().mockResolvedValue({
            username: 'octocat',
            fullName: 'The Octocat',
            avatarUrl: 'https://example.com/avatar.png',
            bio: 'Test bio',
            publicRepos: 2,
            followers: 10,
            profileUrl: 'https://github.com/octocat',
        }),
        getUserRepos: jest.fn().mockResolvedValue([
            {
                name: 'repo-1',
                stars: 4,
                pushedAt: '2026-04-08T00:00:00Z',
            },
            {
                name: 'repo-2',
                stars: 6,
                pushedAt: '2026-04-05T00:00:00Z',
            },
        ]),
    };

    const cachePortMock: CachePort = {
        get: jest.fn().mockResolvedValue(null),
        set: jest.fn().mockResolvedValue(undefined),
    };

    beforeEach(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(GITHUB_PORT)
            .useValue(githubPortMock)
            .overrideProvider(CACHE_PORT)
            .useValue(cachePortMock)
            .compile();

        app = moduleRef.createNestApplication();
        await app.init();

        httpServer = app.getHttpServer() as unknown as Server;
    });

    afterEach(async () => {
        jest.clearAllMocks();
        await app.close();
    });

    it('/metrics/octocat (GET) should return metrics response', async () => {
        const response: SupertestResponse = await request(httpServer)
            .get('/metrics/octocat')
            .expect(200);

        const body = response.body as MetricsResponseBody;

        expect(body.username).toBe('octocat');
        expect(body.metrics.totalStars).toBe(10);
        expect(body.metrics.followersToReposRatio).toBe(5);
        expect(typeof body.metrics.lastPushDaysAgo).toBe('number');
    });
});