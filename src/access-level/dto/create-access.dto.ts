import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class CreateMenuPermissionDto {
    @IsString()
    @IsNotEmpty()
    menuKey: string;
}

export class CreateAccessLevelDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsArray()
    @IsOptional()
    permissions?: CreateMenuPermissionDto[];
}