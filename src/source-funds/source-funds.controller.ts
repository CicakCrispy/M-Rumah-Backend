import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SourceFundsService } from './source-funds.service';
import { CreateSourceFundDto } from './dto/create-source-fund.dto';
import { UpdateSourceFundDto } from './dto/update-source-fund.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@ApiTags('Source Funds')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('source-funds')
export class SourceFundsController {
    constructor(private readonly sourceFundsService: SourceFundsService) {}

    @ApiOperation({ summary: 'Tambah sumber dana' })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateSourceFundDto) {
        return this.sourceFundsService.create(dto);
    }

    @ApiOperation({ summary: 'Get semua sumber dana' })
    @Get()
    findAll() {
        return this.sourceFundsService.findAll();
    }

    @ApiOperation({ summary: 'Get sumber dana by ID' })
    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.sourceFundsService.findOne(id);
    }

    @ApiOperation({ summary: 'Update sumber dana' })
    @Patch(':id')
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateSourceFundDto,
    ) {
        return this.sourceFundsService.update(id, dto);
    }

    @ApiOperation({ summary: 'Hapus sumber dana' })
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.sourceFundsService.remove(id);
    }
}