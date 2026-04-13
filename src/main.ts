/* eslint-disable prettier/prettier */
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppExceptionFilter } from './common/filters/app-exception.filter';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //enabled CORS - open
  app.enableCors();

  // Validation global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  //---

  // Global exception filter
  app.useGlobalFilters(new AppExceptionFilter());
  //---

  // SWAGGER CONFIG
  const config = new DocumentBuilder()
    .setTitle('GitHub Metrics API')
    .setDescription('API to fetch GitHub profiles and compute metrics')
    .setVersion('1.0')
    .build();
  //---

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();