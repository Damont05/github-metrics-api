/* eslint-disable prettier/prettier */
export class UserNotFoundError extends Error {
    constructor(message = 'GitHub user not found') {
        super(message);
        this.name = 'UserNotFoundError';
    }
}