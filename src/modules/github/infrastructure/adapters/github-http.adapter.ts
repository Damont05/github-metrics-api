/* eslint-disable prettier/prettier */
import { HttpService } from '@nestjs/axios';
import {
    Inject,
    Injectable,
    //ServiceUnavailableException,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import type { ConfigType } from '@nestjs/config';
import githubConfig from '../config/github.config';
import { GithubPort } from '../../domain/ports/github.port';
import { GithubUser } from '../../domain/models/github-user.model';
import { GithubRepo } from '../../domain/models/github-repo.model';
import { GithubRateLimitError } from '../../../../common/errors/github-rate-limit.error';
import { UserNotFoundError } from '../../../../common/errors/user-not-found.error';
import { ExternalServiceError } from '../../../../common/errors/external-service.error';

interface GithubUserApiResponse {
    login: string;
    name: string | null;
    avatar_url: string;
    bio: string | null;
    public_repos: number;
    followers: number;
    html_url: string;
}

interface GithubRepoApiResponse {
    name: string;
    stargazers_count: number;
    pushed_at: string | null;
}

@Injectable()
export class GithubHttpAdapter implements GithubPort {
    constructor(
        private readonly httpService: HttpService,
        @Inject(githubConfig.KEY)
        private readonly config: ConfigType<typeof githubConfig>,
    ) { }

    async getUser(username: string): Promise<GithubUser> {
        try {
            const response = await firstValueFrom(
                this.httpService.get<GithubUserApiResponse>(
                    `${this.config.apiUrl}/users/${encodeURIComponent(username)}`,
                    {
                        headers: this.buildHeaders(),
                    },
                ),
            );

            const data = response.data;

            return {
                username: data.login,
                fullName: data.name,
                avatarUrl: data.avatar_url,
                bio: data.bio,
                publicRepos: data.public_repos,
                followers: data.followers,
                profileUrl: data.html_url,
            };
        } catch (error) {
            this.handleGithubError(error);
        }
    }

    async getUserRepos(username: string): Promise<GithubRepo[]> {
        try {
            const response = await firstValueFrom(
                this.httpService.get<GithubRepoApiResponse[]>(
                    `${this.config.apiUrl}/users/${encodeURIComponent(username)}/repos`,
                    {
                        headers: this.buildHeaders(),
                    },
                ),
            );

            return response.data.map((repo) => ({
                name: repo.name,
                stars: repo.stargazers_count,
                pushedAt: repo.pushed_at,
            }));
        } catch (error) {
            this.handleGithubError(error);
        }
    }

    private buildHeaders(): Record<string, string> {
        const headers: Record<string, string> = {
            'User-Agent': this.config.userAgent,
            Accept: 'application/vnd.github+json',
        };

        if (this.config.token) {
            headers.Authorization = `Bearer ${this.config.token}`;
        }

        return headers;
    }

    private handleGithubError(error: unknown): never {
        if (
            typeof error === 'object' &&
            error !== null &&
            'response' in error &&
            typeof error.response === 'object' &&
            error.response !== null
        ) {
            const response = error.response as {
                status?: number;
            };

            if (response.status === 404) {
                throw new UserNotFoundError();
            }

            if (response.status === 403 || response.status === 429) {
                throw new GithubRateLimitError();
            }
        }

        throw new ExternalServiceError();
    }
}
