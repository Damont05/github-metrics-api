/* eslint-disable prettier/prettier */
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import githubConfig from './modules/github/infrastructure/config/github.config';
import { GITHUB_PORT, CACHE_PORT } from './common/constants/injection-tokens';
import { GetHealthUseCase } from './modules/health/application/use-cases/get-health.use-case';
import { GetProfileUseCase } from './modules/github/application/use-cases/get-profile.use-case';
import { GetMetricsUseCase } from './modules/github/application/use-cases/get-metrics.use-case';
import { MetricsCalculatorService } from './modules/github/domain/services/metrics-calculator.service';
import { GithubHttpAdapter } from './modules/github/infrastructure/adapters/github-http.adapter';
import { InMemoryCacheAdapter } from './modules/github/infrastructure/adapters/in-memory-cache.adapter';
import { HealthController } from './modules/health/presentation/controllers/health.controller';
import { ProfilesController } from './modules/github/presentation/controllers/profiles.controller';
import { MetricsController } from './modules/github/presentation/controllers/metrics.controller';
import { UseCaseLoggerService } from './common/logging/use-case-logger.service';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [githubConfig],
        }),
        HttpModule,
    ],
    controllers: [
        HealthController,
        ProfilesController,
        MetricsController,
    ],
    providers: [
        GetHealthUseCase,
        GetProfileUseCase,
        GetMetricsUseCase,
        MetricsCalculatorService,
        UseCaseLoggerService,
        {
            provide: GITHUB_PORT,
            useClass: GithubHttpAdapter,
        },
        {
            provide: CACHE_PORT,
            useClass: InMemoryCacheAdapter,
        },
    ],
})
export class AppModule { }