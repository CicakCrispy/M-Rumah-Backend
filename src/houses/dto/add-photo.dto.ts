import { IsNotEmpty, IsUrl } from 'class-validator';

export class AddPhotoDto {
    @IsUrl()
    @IsNotEmpty()
    url: string;
}