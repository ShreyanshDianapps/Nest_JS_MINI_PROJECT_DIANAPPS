import { IsOptional, IsUUID } from 'class-validator';

export class CreateProfileDto {
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;
}
