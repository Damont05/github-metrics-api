/* eslint-disable prettier/prettier */
import { BadRequestException, Controller, Get, Param } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { GetMetricsUseCase } from '../../application/use-cases/get-metrics.use-case';
import { UsernameParamDto } from '../dto/username-param.dto';
import { UsernameSanitizationPipe } from '../pipes/username-sanitization.pipe';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('metrics')
@Controller('metrics')
export class MetricsController {
    constructor(private readonly getMetricsUseCase: GetMetricsUseCase) { }

    @Get(':username')
    async getMetrics(
        @Param('username', UsernameSanitizationPipe) username: string,
    ) {
        const dto = plainToInstance(UsernameParamDto, { username });
        const errors = await validate(dto);

        if (errors.length > 0) {
            const firstConstraint = errors[0]?.constraints;
            const message =
                firstConstraint ? Object.values(firstConstraint)[0] : 'Invalid request';

            throw new BadRequestException(message);
        }

        return this.getMetricsUseCase.execute(dto.username);
    }
}