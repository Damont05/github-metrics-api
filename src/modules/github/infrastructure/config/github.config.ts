/* eslint-disable prettier/prettier */
import { registerAs } from '@nestjs/config';

export interface GithubConfig {
    apiUrl: string;
    token?: string;
    userAgent: string;
}

export default registerAs(
    'github',
    (): GithubConfig => ({
        apiUrl: process.env.GITHUB_API_URL ?? 'https://api.github.com',
        token: process.env.GITHUB_TOKEN || undefined,
        userAgent:
            process.env.USER_AGENT ?? 'falabella-github-metrics-app',
    }),
);