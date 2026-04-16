import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ─── Prefijo global de la API ────────────────────────────────────────────────
  app.setGlobalPrefix('api/v1');

  // ─── Validación global de DTOs ───────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // ─── Swagger ─────────────────────────────────────────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('CRM Backend API')
    .setDescription(
      `API REST del sistema CRM.\n\n` +
        `**Convenciones:**\n` +
        `- Todas las rutas están prefijadas con \`/api/v1\`\n` +
        `- Las respuestas siguen el formato estándar \`{ status, message, data }\`\n` +
        `- Autenticación mediante Bearer JWT (próximamente)`,
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .setContact('David Ortiz', '', '')
    .setLicense('UNLICENSED', '')
    .addServer(`http://localhost:${process.env.PORT ?? 3000}`, 'Local')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'CRM API Docs',
  });

  // ─── Arranque ─────────────────────────────────────────────────────────────────
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\nApp corriendo en: http://localhost:${port}`);
  console.log(`Documentación:    http://localhost:${port}/docs\n`);
}

bootstrap();
