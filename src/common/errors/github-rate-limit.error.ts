/* eslint-disable prettier/prettier */
export class GithubRateLimitError extends Error {
    constructor(message = 'GitHub rate limit exceeded') {
        super(message);
        this.name = 'GithubRateLimitError';
    }
}