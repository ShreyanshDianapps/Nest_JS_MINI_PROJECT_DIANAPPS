import { IsNotEmpty, IsString } from 'class-validator';

export class EmploymentStepDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  designation: string;
}
