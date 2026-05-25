import { IsNotEmpty, IsString } from 'class-validator';

export class BasicStepInfoDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;
}
