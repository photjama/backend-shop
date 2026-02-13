// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express'; // 1. ต้อง import ตัวนี้เพิ่ม
import { join } from 'path'; // 2. import path มาใช้จัดการ folder

async function bootstrap() {
  // 3. ใส่ <NestExpressApplication> เพื่อให้เรียกใช้ useStaticAssets ได้
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  // ✅ 4. เพิ่มบรรทัดนี้ เพื่อเปิดโฟลเดอร์ uploads ให้คนภายนอกเข้าดูรูปได้
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  await app.listen(3000);
}
bootstrap();
