import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import express from 'express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';

const uploadDir = join(process.cwd(), 'files');
if (!existsSync(uploadDir)) {
  mkdirSync(uploadDir, { recursive: true });
}

@ApiBearerAuth()
@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productoService: ProductService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createProductoDto: CreateProductDto) {
    return this.productoService.create(createProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.productoService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('back')
  async backend(@Req() req: express.Request) {
    const builder = await this.productoService.queryBuilder('productos');

    if (req.query.q) {
      builder.where('productos.nombre LIKE :q', { q: `%${req.query.q}%` });
    }

    const sort: any = req.query.sort;
    if (sort) {
      builder.orderBy('productos.precio', sort.toUpperCase() as 'ASC' | 'DESC');
    }

    const page: number = parseInt(req.query.page as any) || 1;
    const limit: number = parseInt(req.query.limit as any) || 10;

    builder.offset((page - 1) * limit).limit(limit);

    const total = await builder.getCount();

    return {
      data: await builder.getMany(),
      total,
      page,
      last_page: Math.ceil(total / limit),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/actualizar-img')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, uploadDir),
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = (extname(file.originalname) || '.jpg').toLowerCase();
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 1024 * 1024 * 4 },
      fileFilter: (_req, file, cb) => {
        const allowed = /^image\/(png|jpeg|jpg|webp)$/i;
        if (!allowed.test(file.mimetype)) {
          return cb(
            new BadRequestException('Solo se permiten imágenes PNG, JPG, JPEG o WEBP.'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async actualizarImagen(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No se recibió ninguna imagen válida (máx. 4 MB).');
    }
    return this.productoService.uploadImagen(+id, file.filename);
  }

  @Get('file/:img')
  verImagen(@Param('img') img: string, @Res() res: express.Response) {
    return res.sendFile(join(uploadDir, img));
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productoService.remove(+id);
  }
}