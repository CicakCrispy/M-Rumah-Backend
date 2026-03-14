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
import { HousesService } from './houses.service';
import { CreateHouseDto } from './dto/create-house.dto';
import { UpdateHouseDto } from './dto/update-house.dto';
import { QueryHouseDto } from './dto/query-house.dto';
import { AddPhotoDto } from './dto/add-photo.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@ApiTags('Houses')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('houses')
export class HousesController {
    constructor(private readonly housesService: HousesService) {}

    // ─── HOUSE ────────────────────────────────────────────────────────────────

    @ApiOperation({ summary: 'Tambah rumah baru' })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateHouseDto) {
        return this.housesService.create(dto);
    }

    @ApiOperation({ summary: 'Get semua rumah' })
    @Get()
    findAll(@Query() query: QueryHouseDto) {
        return this.housesService.findAll(query);
    }

    @ApiOperation({ summary: 'Get rumah by ID' })
    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.housesService.findOne(id);
    }

    @ApiOperation({ summary: 'Update rumah' })
    @Patch(':id')
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateHouseDto,
    ) {
        return this.housesService.update(id, dto);
    }

    @ApiOperation({ summary: 'Hapus rumah' })
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.housesService.remove(id);
    }

    // ─── PHOTO ────────────────────────────────────────────────────────────────

    @ApiOperation({ summary: 'Get semua foto rumah' })
    @Get(':id/photos')
    getPhotos(@Param('id', ParseUUIDPipe) id: string) {
        return this.housesService.getPhotos(id);
    }

    @ApiOperation({ summary: 'Tambah foto rumah' })
    @Post(':id/photos')
    @HttpCode(HttpStatus.CREATED)
    addPhoto(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: AddPhotoDto,
    ) {
        return this.housesService.addPhoto(id, dto);
    }

    @ApiOperation({ summary: 'Hapus foto rumah' })
    @Delete(':id/photos/:photoId')
    removePhoto(
        @Param('id', ParseUUIDPipe) id: string,
        @Param('photoId', ParseUUIDPipe) photoId: string,
    ) {
        return this.housesService.removePhoto(id, photoId);
    }
}
