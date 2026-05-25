import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ContactStepDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;
}
