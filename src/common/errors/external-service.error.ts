/* eslint-disable prettier/prettier */
export class ExternalServiceError extends Error {
    constructor(message = 'External service unavailable') {
        super(message);
        this.name = 'ExternalServiceError';
    }
}