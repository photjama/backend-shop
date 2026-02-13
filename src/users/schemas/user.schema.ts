// src/users/schemas/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
export type UserRole = 'user' | 'admin'; // สามารถกำหนดประเภทผู้ใช้ในฐานข้อมูลได้

@Schema({ timestamps: true })
export class User {
  @Prop({
    required: true, //ห้ามว่าง
    unique: true, //ห้ามซ้ำ
    lowercase: true, //เปลี่ยนเป็นตัวพิมพ์เล็ก
    trim: true, //ตัดช่องว่างข้างหน้า-ข้างหลัง
    index: true, //สร้าง index เพื่อให้ค้นหาได้เร็วขึ้น
  })
  email: string;

  @Prop({ required: true, select: false }) //select: false เพื่อไม่ให้ดึงข้อมูลฟิลด์นี้มาโดยดีฟอลต์
  passwordHash: string;

  @Prop({ required: true, default: 'user' })
  role: UserRole;

  @Prop({ type: String, select: false, default: null })
  refreshTokenHash?: string | null;
}

export const UserSchema = SchemaFactory.createForClass(User);
