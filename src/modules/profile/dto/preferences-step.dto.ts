import { IsBoolean } from 'class-validator';

export class PreferencesStepDto {
  @IsBoolean()
  emailNotifications: boolean;

  @IsBoolean()
  smsNotifications: boolean;
}
