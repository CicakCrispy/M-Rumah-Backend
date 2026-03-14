import { Type } from "class-transformer";
import { IsArray, IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from "class-validator";

export class CreateBudgetItemDto{

    @IsString()
    @IsNotEmpty()
    description : string;

    @IsNumber()
    @Min(1)
    quantity: number;

    @IsNumber()
    @Min(0)
    budgetAmount: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    usedAmount?: number;
    
}

export class CreateBudgetDto{
    @IsString()
    @IsNotEmpty()
    documentNo: string;

    @IsDateString()
    date: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    totalBudget?: number;

    @IsOptional()
    @IsString()
    note?: string;

    @IsArray()
    @ValidateNested({each: true})
    @Type(() => CreateBudgetItemDto)
    items: CreateBudgetItemDto[];
}