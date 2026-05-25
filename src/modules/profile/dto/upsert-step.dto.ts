import { IsEnum, IsObject } from 'class-validator';
import { ProfileStepKey } from 'src/common/enums/profile-step-key.enum';
import { StepAction } from 'src/common/enums/step-action.enum';

export class UpsertStepDto {
  @IsEnum(ProfileStepKey)
  stepKey: ProfileStepKey;
  @IsEnum(StepAction)
  action: StepAction;

  @IsObject()
  data: Record<string, any>;
}
