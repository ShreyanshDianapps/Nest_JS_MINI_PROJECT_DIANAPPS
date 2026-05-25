import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProfileStatus } from '../../../common/enums/profile-status.enum';
import { ProfileStep } from './profile-step.entity';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ProfileStatus,
    default: ProfileStatus.IN_PROGRESS,
  })
  status: ProfileStatus;

  @Column()
  createdByUserId: string;

  @Column({ nullable: true })
  ownerUserId: string;

  @OneToMany(() => ProfileStep, (step) => step.profile, {
    cascade: true,
  })
  steps: ProfileStep[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // @OneToMany(()=>Pro)
}
