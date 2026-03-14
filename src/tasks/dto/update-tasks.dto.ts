import { PartialType } from "@nestjs/swagger";
import { CreateTaskDto } from "./create-tasks.dto";
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsUUID, Min } from "class-validator";
import { TaskReferenceType, TaskStatus } from "@prisma/client";
import { Type } from "class-transformer";

export class UpdateTaskDto extends PartialType(CreateTaskDto){}

export class UpdateTaskStatusDto{
    
    @IsEnum(TaskStatus)
    @IsNotEmpty()
    status: TaskStatus;
}

export class QueryTaskDto {
    @IsEnum(TaskStatus)
    @IsOptional()
    status?: TaskStatus;

    @IsEnum(TaskReferenceType)
    @IsOptional()
    referenceType?: TaskReferenceType;

    @IsUUID()
    @IsOptional()
    referenceId?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit?: number = 10;
}