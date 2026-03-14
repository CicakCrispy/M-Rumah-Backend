import { IsArray, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateHouseDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsOptional()
    @IsString()
    address?: string;

    @IsOptional()
    @IsString()
    note?: string;

    @IsOptional()
    @IsString()
    responsibleId?: string;

    @IsOptional()
    @IsArray()
    @IsUrl({}, { each: true })
    photos?: string[]; // array of URL
}