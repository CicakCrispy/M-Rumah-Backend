import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards, Req } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { CreateTaskDto } from './dto/create-tasks.dto';
import { QueryTaskDto, UpdateTaskDto, UpdateTaskStatusDto } from './dto/update-tasks.dto';
import { GetUser } from 'src/common/decorators/current-user.decorator';


@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

// POST /tasks
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
      @GetUser('sub') userId: string,
      @Body() dto: CreateTaskDto
      ) {
    return this.tasksService.create(userId, dto);
  }

// GET /tasks?status=&referenceType=&referenceId=
    @Get()
    findAll(
      @GetUser('sub') userId: string,
      @Query() query: QueryTaskDto
    ) {
    return this.tasksService.findAll(userId, query);
  }

// GET /tasks/:id 
    @Get(':id')
    findOne(
      @GetUser('sub') userId: string,
      @Param('id', ParseUUIDPipe) id: string
    ) {
    return this.tasksService.findOne(userId, id);
  }

// PATCH /tasks/:id
    @Patch(':id')
    update(
        @GetUser('sub') userId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateTaskDto
      ) {
    return this.tasksService.update(userId, id, dto);
  }

// PATCH /tasks/:id/status
    @Patch(':id/status')
    updateStatus(
      @GetUser('sub') userId: string,
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: UpdateTaskStatusDto,
      ) {
    return this.tasksService.updateStatus(userId, id, dto);
  }

// DELETE /tasks/:id
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
      @GetUser('sub') userId: string,
      @Param('id', ParseUUIDPipe) id: string
    ) {
    return this.tasksService.remove(userId, id);
  }
}
