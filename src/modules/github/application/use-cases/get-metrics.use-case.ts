/* eslint-disable prettier/prettier */
import { Inject, Injectable } from '@nestjs/common';
import { CACHE_PORT, GITHUB_PORT } from '../../../../common/constants/injection-tokens';

import { MetricsCalculatorService } from '../../domain/services/metrics-calculator.service';
import { MetricsResponse } from '../../domain/models/metrics.model';

import type { CachePort } from '../../domain/ports/cache.port';
import type { GithubPort } from '../../domain/ports/github.port';

import { UseCaseLoggerService } from '../../../../common/logging/use-case-logger.service';

@Injectable()
export class GetMetricsUseCase {
    private static readonly CACHE_TTL_SECONDS = 300;

    constructor(
        @Inject(GITHUB_PORT)
        private readonly githubPort: GithubPort,
        @Inject(CACHE_PORT)
        private readonly cachePort: CachePort,
        private readonly metricsCalculator: MetricsCalculatorService,
        private readonly useCaseLogger: UseCaseLoggerService,
    ) { }

    async execute(username: string): Promise<MetricsResponse> {
        const startedAt = this.useCaseLogger.logStart('GetMetricsUseCase', { username });

        try {
            const cacheKey = `metrics:${username}`;

            const cachedMetrics = await this.cachePort.get<MetricsResponse>(cacheKey);
            if (cachedMetrics) {
                this.useCaseLogger.logFinish('GetMetricsUseCase', startedAt, {
                    username,
                    source: 'cache',
                });
                return cachedMetrics;
            }

            const user = await this.githubPort.getUser(username);
            const repos = await this.githubPort.getUserRepos(username);

            const metrics = this.metricsCalculator.compute(
                user.followers,
                user.publicRepos,
                repos,
            );

            const response: MetricsResponse = {
                username: user.username,
                metrics,
            };

            await this.cachePort.set(
                cacheKey,
                response,
                GetMetricsUseCase.CACHE_TTL_SECONDS,
            );

            this.useCaseLogger.logFinish('GetMetricsUseCase', startedAt, {
                username,
                source: 'github',
            });

            return response;
        } catch (error) {
            this.useCaseLogger.logError('GetMetricsUseCase', startedAt, error, {
                username,
            });
            throw error;
        }
    }
}