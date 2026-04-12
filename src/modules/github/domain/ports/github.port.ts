/* eslint-disable prettier/prettier */
import { GithubRepo } from '../models/github-repo.model';
import { GithubUser } from '../models/github-user.model';

export interface GithubPort {
    getUser(username: string): Promise<GithubUser>;
    getUserRepos(username: string): Promise<GithubRepo[]>;
}
