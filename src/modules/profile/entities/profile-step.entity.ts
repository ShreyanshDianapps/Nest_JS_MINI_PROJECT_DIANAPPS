import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Profile } from './profile.entity';
import { ProfileStepKey } from 'src/common/enums/profile-step-key.enum';
import { ProfileStepStatus } from 'src/common/enums/profile-step-status.enum';

@Entity('profile_steps')
@Unique(['profileId', 'stepKey'])
export class ProfileStep {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  profileId: string;

  @ManyToOne(() => Profile, (profile) => profile.steps, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profileId' })
  profile: Profile;

  @Column({
    type: 'enum',
    enum: ProfileStepKey,
  })
  stepKey: ProfileStepKey;

  @Column({
    type: 'enum',
    enum: ProfileStepStatus,
    default: ProfileStepStatus.DRAFT,
  })
  status: ProfileStepStatus;

  @Column({ type: 'jsonb', default: {} })
  data: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
