/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class UseCaseLoggerService {
    private readonly logger = new Logger('UseCaseLogger');

    logStart(useCaseName: string, metadata?: Record<string, unknown>): number {
        const startedAt = Date.now();
        this.logger.log(
            `${useCaseName} started${metadata ? ` ${JSON.stringify(metadata)}` : ''}`,
        );
        return startedAt;
    }

    logFinish(
        useCaseName: string,
        startedAt: number,
        metadata?: Record<string, unknown>,
    ): void {
        const durationMs = Date.now() - startedAt;
        this.logger.log(
            `${useCaseName} finished in ${durationMs}ms${metadata ? ` ${JSON.stringify(metadata)}` : ''
            }`,
        );
    }

    logError(
        useCaseName: string,
        startedAt: number,
        error: unknown,
        metadata?: Record<string, unknown>,
    ): void {
        const durationMs = Date.now() - startedAt;
        const message =
            error instanceof Error ? error.message : 'Unknown error';

        this.logger.error(
            `${useCaseName} failed in ${durationMs}ms: ${message}${metadata ? ` ${JSON.stringify(metadata)}` : ''
            }`,
        );
    }
}