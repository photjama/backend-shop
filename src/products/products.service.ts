// src/products/products.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { safeUnlinkByRelativePath } from '../common/utils/file.utils';

interface FileUpload {
  path: string;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,
  ) {}

  private toPublicPath(filePath: string): string {
    const normalized = filePath.replace(/\\/g, '/');
    return normalized.replace(/^\.?\/?uploads\//, '').replace(/^uploads\//, '');
  }

  async create(dto: CreateProductDto, file?: FileUpload): Promise<Product> {
    const diskPath = file?.path ? file.path.replace(/\\/g, '/') : undefined;
    const fileUrl = diskPath ? this.toPublicPath(diskPath) : undefined;

    try {
      return await this.productModel.create({
        ...dto,
        ...(fileUrl ? { imageUrl: fileUrl } : {}),
      });
    } catch {
      if (diskPath) {
        await safeUnlinkByRelativePath(diskPath);
      }
      throw new InternalServerErrorException('Create product failed');
    }
  }

  async findAll(): Promise<Product[]> {
    return this.productModel.find().exec();
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    file?: FileUpload,
  ): Promise<Product> {
    const diskPath = file?.path ? file.path.replace(/\\/g, '/') : undefined;
    const fileUrl = diskPath ? this.toPublicPath(diskPath) : undefined;

    // 2. เตรียมข้อมูลที่จะอัปเดต โดยรวม imageUrl เข้าไปด้วยถ้ามีไฟล์ส่งมา
    const updateData = {
      ...dto,
      ...(fileUrl ? { imageUrl: fileUrl } : {}), // ใช้ imageUrl ให้ตรงกับ Entity ของคุณ
    };

    const updated = await this.productModel
      .findByIdAndUpdate(
        id,
        { $set: updateData }, // ใช้ updateData แทน dto
        { new: true, runValidators: true },
      )
      .exec();

    if (!updated) {
      // ถ้าอัปเดตไม่สำเร็จ และมีไฟล์ถูกอัปโหลดมา ให้ลบไฟล์ทิ้งเพื่อไม่ให้หนักเครื่อง
      if (diskPath) {
        await safeUnlinkByRelativePath(diskPath);
      }
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    const productData = product.toObject() as unknown as Record<
      string,
      unknown
    >;
    if (typeof productData.fileUrl === 'string') {
      await safeUnlinkByRelativePath(`uploads/${productData.fileUrl}`);
    }

    await product.deleteOne();
    return product;
  }

  // Advanced: Search with filters and sorting
  async search(options: {
    keyword?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }): Promise<Product[]> {
    const { keyword, minPrice, maxPrice, sort } = options;

    const filter: Record<string, any> = {};

    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (minPrice !== undefined) priceFilter.$gte = minPrice;
      if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
      filter.price = priceFilter;
    }

    let sortOption: Record<string, 1 | -1> = {};
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    return this.productModel.find(filter).sort(sortOption).exec();
  }
}
