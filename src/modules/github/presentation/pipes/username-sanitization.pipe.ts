/* eslint-disable prettier/prettier */
import { Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class UsernameSanitizationPipe implements PipeTransform<string, string> {
    transform(value: string): string {
        return value.trim();
    }
}