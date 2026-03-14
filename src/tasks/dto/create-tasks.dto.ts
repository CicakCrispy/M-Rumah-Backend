import { TaskReferenceType, TaskStatus } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator"

export class CreateTaskDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsEnum(TaskStatus)
    @IsOptional()
    status?: TaskStatus;

    @IsUUID()
    @IsOptional()
    referenceId?: string;

    @IsEnum(TaskReferenceType)
    @IsOptional()
    referenceType?: TaskReferenceType;
}