/* eslint-disable prettier/prettier */
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import type { Response as ExpressResponse } from 'express';
import { ExternalServiceError } from '../errors/external-service.error';
import { GithubRateLimitError } from '../errors/github-rate-limit.error';
import { UserNotFoundError } from '../errors/user-not-found.error';

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<ExpressResponse>();

        if (exception instanceof UserNotFoundError) {
            response.status(HttpStatus.NOT_FOUND).json({
                statusCode: HttpStatus.NOT_FOUND,
                message: exception.message,
            });
            return;
        }

        if (exception instanceof GithubRateLimitError) {
            response.status(HttpStatus.TOO_MANY_REQUESTS).json({
                statusCode: HttpStatus.TOO_MANY_REQUESTS,
                message: exception.message,
            });
            return;
        }

        if (exception instanceof ExternalServiceError) {
            response.status(HttpStatus.SERVICE_UNAVAILABLE).json({
                statusCode: HttpStatus.SERVICE_UNAVAILABLE,
                message: exception.message,
            });
            return;
        }

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            response.status(status).json(
                typeof exceptionResponse === 'string'
                    ? {
                        statusCode: status,
                        message: exceptionResponse,
                    }
                    : exceptionResponse,
            );
            return;
        }

        response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Internal server error',
        });
    }
}