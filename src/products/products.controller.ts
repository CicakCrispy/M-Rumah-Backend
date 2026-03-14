import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateUnitDto } from './dto/create-unit.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@ApiTags('Products')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) {}

// CATEGORY //
    @ApiOperation({ summary: 'Tambah kategori' })
    @Post('categories')
    @HttpCode(HttpStatus.CREATED)
    createCategory(@Body() dto: CreateCategoryDto) {
        return this.productsService.createCategory(dto);
    }

    @ApiOperation({ summary: 'Get semua kategori' })
    @Get('categories')
    findAllCategories() {
        return this.productsService.findAllCategories();
    }

    @ApiOperation({ summary: 'Hapus kategori' })
    @Delete('categories/:id')
    removeCategory(@Param('id', ParseUUIDPipe) id: string) {
        return this.productsService.removeCategory(id);
    }

// UNIT //
    @ApiOperation({ summary: 'Tambah unit' })
    @Post('units')
    @HttpCode(HttpStatus.CREATED)
    createUnit(@Body() dto: CreateUnitDto) {
        return this.productsService.createUnit(dto);
    }

    @ApiOperation({ summary: 'Get semua unit' })
    @Get('units')
    findAllUnits() {
        return this.productsService.findAllUnits();
    }

    @ApiOperation({ summary: 'Hapus unit' })
    @Delete('units/:id')
    removeUnit(@Param('id', ParseUUIDPipe) id: string) {
        return this.productsService.removeUnit(id);
    }

// PRODUCT //
    @ApiOperation({ summary: 'Tambah produk baru' })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateProductDto) {
        return this.productsService.create(dto);
    }

    @ApiOperation({ summary: 'Get semua produk' })
    @Get()
    findAll(@Query() query: QueryProductDto) {
        return this.productsService.findAll(query);
    }

    @ApiOperation({ summary: 'Get produk by ID' })
    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.productsService.findOne(id);
    }

    @ApiOperation({ summary: 'Update produk' })
    @Patch(':id')
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateProductDto,
    ) {
        return this.productsService.update(id, dto);
    }

    @ApiOperation({ summary: 'Hapus produk' })
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.productsService.remove(id);
    }
}
