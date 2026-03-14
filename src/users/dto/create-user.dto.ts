import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator'; 

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    @Length(6, 20, { message: 'Password must be between 6 and 20 characters' }) 
    password: string;
}