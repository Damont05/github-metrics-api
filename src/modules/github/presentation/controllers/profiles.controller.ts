/* eslint-disable prettier/prettier */
import { BadRequestException, Controller, Get, Param } from '@nestjs/common';
import { GetProfileUseCase } from '../../application/use-cases/get-profile.use-case';
import { UsernameParamDto } from '../dto/username-param.dto';
import { UsernameSanitizationPipe } from '../pipes/username-sanitization.pipe';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('profiles')
@Controller('profiles')
export class ProfilesController {
    constructor(private readonly getProfileUseCase: GetProfileUseCase) { }

    @Get(':username')
    async getProfile(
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
        return this.getProfileUseCase.execute(username);
    }
}