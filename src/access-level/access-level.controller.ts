import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AccessLevelService } from './access-level.service';
import { CreateAccessLevelDto } from './dto/create-access.dto';
import { UpdateAccessLevelDto } from './dto/update-access.dto';
import { SyncPermissionsDto } from './dto/sync-permissions.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@UseGuards(JwtAuthGuard)
@Controller('access-level')
export class AccessLevelController {
  constructor(private readonly accessLevelService: AccessLevelService) {}

  
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto : CreateAccessLevelDto){
    return this.accessLevelService.create(dto);
  }

  @Get()
  findAll(){
    return this.accessLevelService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string){
    return this.accessLevelService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAccessLevelDto){
    return this.accessLevelService.update(id, dto);
  }

  @Patch(':id/permissions')
  syncPermissions(
    @Param('id') id: string,
    @Body() body: SyncPermissionsDto){
    return this.accessLevelService.syncPermissions(id,body.menuKeys);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string){
    return this.accessLevelService.remove(id);
  }

}
