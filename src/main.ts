import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import basicAuth from 'express-basic-auth';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
    ],
    credentials: true,
  });
  if (process.env.NODE_ENV === 'development') {
    const docsUser = process.env.API_DOCS_USER;
    const docsPass = process.env.API_DOCS_PASS;

    if (!docsUser || !docsPass) {
      console.error(
        'API documentation credentials are not set. Please set API_DOCS_USER and API_DOCS_PASS environment variables.',
      );
      process.exit(1);
    }

    app.use(
      '/api',
      basicAuth({
        challenge: true,
        users: { [docsUser]: docsPass },
      }),
    );

    const config = new DocumentBuilder()
      .setTitle('KIB Movie API')
      .setDescription('API for managing movies, ratings, and watch-lists')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
  }

  const port = process.env.PORT || 8080;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(
    `📖 API documentation available at: http://localhost:${port}/api`,
  );
}
bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
