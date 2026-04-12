/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class UsernameParamDto {
    @IsString({ message: 'Username is string' })
    @IsNotEmpty({ message: 'Username is required' })
    @Length(1, 39, { message: 'Username must be at most 39 characters long' })
    @Matches(/^(?!-)(?!.*--)[a-zA-Z0-9-]+(?<!-)$/, {
        message: 'Invalid GitHub username',
    })
    username!: string;
}