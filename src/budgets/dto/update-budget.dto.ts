import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class UpdateBudgetItemDto {
    @IsOptional()
    @IsString()
    id?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    quantity?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    budgetAmount?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    usedAmount?: number;
}

export class UpdateBudgetDto {
    @IsOptional()
    @IsString()
    documentNo?: string;

    @IsOptional()
    @IsDateString()
    date?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    totalBudget?: number;

    @IsOptional()
    @IsString()
    note?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateBudgetItemDto)
    items?: UpdateBudgetItemDto[];
}