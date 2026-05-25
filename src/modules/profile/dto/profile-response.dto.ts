import { Exclude, Expose, Type } from 'class-transformer';
import { ProfileStatus } from '../../../common/enums/profile-status.enum';
import { ProfileStepResponseDto } from './profile-step-response.dto';

/** Public shape of a Profile (with its steps) in API responses. */
@Exclude()
export class ProfileResponseDto {
  @Expose()
  id: string;

  @Expose()
  status: ProfileStatus;

  @Expose()
  createdByUserId: string;

  @Expose()
  ownerUserId: string;

  @Expose()
  @Type(() => ProfileStepResponseDto)
  steps: ProfileStepResponseDto[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
