import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { QueryBudgetDto } from './dto/query-budget.dto';
import { BudgetService } from './budgets.service';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  // POST /budgets
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateBudgetDto) {
    return this.budgetService.create(dto);
  }

  // GET /budgets?page=1&limit=10&documentNo=...
  @Get()
  findAll(@Query() query: QueryBudgetDto) {
    return this.budgetService.findAll(query);
  }

  // GET /budgets/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.budgetService.findOne(id);
  }

  // PATCH /budgets/:id
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBudgetDto) {
    return this.budgetService.update(id, dto);
  }

  // DELETE /budgets/:id
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.budgetService.remove(id);
  }

  // PATCH /budgets/:id/items/:itemId/used-amount
  @Patch(':id/items/:itemId/used-amount')
  updateUsedAmount(
    @Param('id', ParseUUIDPipe) budgetId: string,
    @Param('itemId') itemId: string,
    @Body('usedAmount') usedAmount: number,
  ) {
    return this.budgetService.updateUsedAmount(budgetId, itemId, usedAmount);
  }
}
