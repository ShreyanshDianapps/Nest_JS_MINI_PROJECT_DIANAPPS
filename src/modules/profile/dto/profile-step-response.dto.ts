import { Exclude, Expose } from 'class-transformer';
import { ProfileStepKey } from '../../../common/enums/profile-step-key.enum';
import { ProfileStepStatus } from '../../../common/enums/profile-step-status.enum';

/** Public shape of a ProfileStep in API responses. */
@Exclude()
export class ProfileStepResponseDto {
  @Expose()
  id: string;

  @Expose()
  profileId: string;

  @Expose()
  stepKey: ProfileStepKey;

  @Expose()
  status: ProfileStepStatus;

  @Expose()
  data: Record<string, any>;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
