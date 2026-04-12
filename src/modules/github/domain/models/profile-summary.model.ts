/* eslint-disable prettier/prettier */
export interface ProfileSummary {
    username: string;
    fullName: string | null;
    avatarUrl: string;
    bio: string | null;
    publicRepos: number;
    followers: number;
    profileUrl: string;
}