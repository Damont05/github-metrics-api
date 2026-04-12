/* eslint-disable prettier/prettier */
import { Inject, Injectable } from '@nestjs/common';
import { CACHE_PORT, GITHUB_PORT } from '../../../../common/constants/injection-tokens';
import type { CachePort } from '../../domain/ports/cache.port';
import type { GithubPort } from '../../domain/ports/github.port';
import type { ProfileSummary } from '../../domain/models/profile-summary.model';

import { UseCaseLoggerService } from '../../../../common/logging/use-case-logger.service';


@Injectable()
export class GetProfileUseCase {
    private static readonly CACHE_TTL_SECONDS = 300;

    constructor(
        @Inject(GITHUB_PORT)
        private readonly githubPort: GithubPort,
        @Inject(CACHE_PORT)
        private readonly cachePort: CachePort,
        private readonly useCaseLogger: UseCaseLoggerService,
    ) { }

    async execute(username: string): Promise<ProfileSummary> {

        const startedAt = this.useCaseLogger.logStart('GetProfileUseCase', { username });

        try {
            const cacheKey = `profile:${username}`;

            const cachedProfile = await this.cachePort.get<ProfileSummary>(cacheKey);
            if (cachedProfile) {
                this.useCaseLogger.logFinish('GetProfileUseCase', startedAt, {
                    username,
                    source: 'cache',
                });
                return cachedProfile;
            }

            const user = await this.githubPort.getUser(username);

            const profile: ProfileSummary = {
                username: user.username,
                fullName: user.fullName,
                avatarUrl: user.avatarUrl,
                bio: user.bio,
                publicRepos: user.publicRepos,
                followers: user.followers,
                profileUrl: user.profileUrl,
            };

            await this.cachePort.set(
                cacheKey,
                profile,
                GetProfileUseCase.CACHE_TTL_SECONDS,
            );

            this.useCaseLogger.logFinish('GetProfileUseCase', startedAt, {
                username,
                source: 'github',
            });

            return profile;

        } catch (error) {
            this.useCaseLogger.logError('GetProfileUseCase', startedAt, error, {
                username,
            });
            throw error;
        }

    }
}