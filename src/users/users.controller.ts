import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { GetUser } from 'src/common/decorators/current-user.decorator';
import { QueryUserDto } from './dto/query-user.dto';

@ApiTags('Users')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Get semua user' })
  @Get()
  findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  @ApiOperation({summary: 'Get profil user yanng sedang login'})
  @Get('me')
  getMyUser(@GetUser('sub') userId: string) {
    return this.usersService.getMyUser(userId, userId);
}

  @ApiOperation({ summary: 'Get user by ID' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @ApiOperation({ summary: 'Update user' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @GetUser('sub') requestId: string) {
    return this.usersService.update(id, dto, requestId);
  }

  @ApiOperation({ summary: 'Hapus user' })
  @Delete(':id')
  remove(@Param('id') id: string, @GetUser('sub') requestId: string) {
    return this.usersService.remove(id, requestId);
  }
}
