import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSourceFundDto {
    @IsString()
    @IsNotEmpty()
    name: string;
}