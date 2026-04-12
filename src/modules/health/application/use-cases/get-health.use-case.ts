/* eslint-disable prettier/prettier */
export interface HealthResponse {
    status: 'ok';
}

export class GetHealthUseCase {
    execute(): HealthResponse {
        return {
            status: 'ok',
        };
    }
}