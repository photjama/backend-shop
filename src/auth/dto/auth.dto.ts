// dto คือ โครงสร้างข้อมูลที่ใช้ในการส่งข้อมูลระหว่าง client กับ server
// src/auth/dto/auth.dto.ts
// auth.dto.ts คือ ไฟล์ที่กำหนดโครงสร้างข้อมูลสำหรับการรับข้อมูลการเข้าสู่ระบบและการลงทะเบียน
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class AuthDto {
  @IsEmail({}, { message: 'รูปแบบอีเมลไม่ถูกต้อง' }) // ตรวจสอบว่าเป็นอีเมลที่ถูกต้อง
  email: string;

  @IsNotEmpty() // ตรวจสอบว่าไม่เป็นค่าว่าง
  @MinLength(8, { message: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร' }) // ตรวจสอบความยาวของรหัสผ่าน
  password: string;
}
