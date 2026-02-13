// src/products/dto/create-product.dto.ts
import {
  IsString,
  IsNumber,
  Min,
  IsNotEmpty,
  IsOptional,
  IsArray,
  //IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  // ชื่อสินค้า
  @IsString() // ต้องเป็นตัวอักษร
  @IsNotEmpty() // ห้ามเป็นค่าว่าง
  name: string;

  // ราคา
  @IsNumber() // ต้องเป็นตัวเลข
  @Min(0) // ค่าน้อยสุดคือ 0 (ห้ามติดลบ)
  @Type(() => Number) // แปลงจาก form-data (string) เป็น number
  price: number;

  // รายละเอียด (ไม่บังคับ)
  @IsString() // ถ้ามีต้องเป็น string
  @IsOptional() // มีก็ได้ ไม่มีก็ได้
  description?: string;

  // สี (ไม่บังคับ)
  @IsString({ each: true }) // แต่ละค่าต้องเป็น string
  @IsArray() // ต้องเป็น array
  @IsOptional() // มีก็ได้ ไม่มีก็ได้
  colors?: string[];
}
export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  colors: string[];
}
