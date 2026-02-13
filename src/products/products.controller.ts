// src/products/products.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { PRODUCT_IMAGE } from './products.constants';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /*@Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }*/
  @Post()
  @UseGuards(AccessTokenGuard, RolesGuard) // <-- ใช้ Guard
  @Roles('admin')
  @UseInterceptors(FileInterceptor('image'))
  create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({
            maxSize: PRODUCT_IMAGE.MAX_SIZE,
          }),
        ],
      }),
    )
    file?: any,
  ) {
    return this.productsService.create(createProductDto, file);
  }

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // GET /products/search?keyword=board&minPrice=10&maxPrice=5000&sort=price_desc
  @Get('search')
  search(
    @Query('keyword') keyword?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sort') sort?: string,
  ) {
    const minPriceNum = minPrice ? parseFloat(minPrice) : undefined;
    const maxPriceNum = maxPrice ? parseFloat(maxPrice) : undefined;
    return this.productsService.search({
      keyword,
      minPrice: minPriceNum && !isNaN(minPriceNum) ? minPriceNum : undefined,
      maxPrice: maxPriceNum && !isNaN(maxPriceNum) ? maxPriceNum : undefined,
      sort,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  /* @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }*/
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image')) // ชื่อตรงนี้ต้องตรงกับ Key ใน Postman
  update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFile() file?: any,
  ) {
    return this.productsService.update(id, updateProductDto, file);
  }
  @Delete(':id')
  @UseGuards(AccessTokenGuard, RolesGuard) // <-- ใช้ Guard
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
