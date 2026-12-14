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
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import express from 'express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // ajusta la ruta si tu guard está en otra carpeta
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';

@ApiBearerAuth()
@ApiTags('Products')
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productoService: ProductService) {}

  @Post()
  create(@Body() createProductoDto: CreateProductDto) {
    return this.productoService.create(createProductoDto);
  }

  @Get()
  findAll() {
    return this.productoService.findAll();
  }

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

  @Post(':id/actualizar-img')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './files',
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async actualizarImagen(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({ fileType: /(png|jpeg|jpg|webp)$/i }),
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 4 }), // 4 MB
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.productoService.uploadImagen(+id, file.filename);
  }

  // Nota: si la etiqueta <img> en Angular no envía token por cabecera y te da 401,
  // en clase se comenta temporalmente @UseGuards(JwtAuthGuard) o se crea un endpoint público para ver archivos.
  @Get('file/:img')
  verImagen(@Param('img') img: string, @Res() res: express.Response) {
    return res.sendFile(join(process.cwd(), 'files', img));
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productoService.remove(+id);
  }
}