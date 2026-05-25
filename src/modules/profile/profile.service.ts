import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository, DataSource, EntityManager } from 'typeorm';

import { validate } from 'class-validator';
import { plainToInstance, instanceToPlain } from 'class-transformer';

import { Profile } from './entities/profile.entity';
import { ProfileStep } from './entities/profile-step.entity';

import { CreateProfileDto } from './dto/create-profile.dto';
import { UpsertStepDto } from './dto/upsert-step.dto';

import { ProfileStatus } from 'src/common/enums/profile-status.enum';
import { ProfileStepStatus } from 'src/common/enums/profile-step-status.enum';
import { StepAction } from 'src/common/enums/step-action.enum';

import { STEP_REGISTRY } from './steps/step-registry';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private readonly profilesRepo: Repository<Profile>,

    @InjectRepository(ProfileStep)
    private readonly profileStepsRepo: Repository<ProfileStep>,

    private readonly dataSource: DataSource,
  ) {}

  async createProfile(
    dto: CreateProfileDto,
    adminUserId: string,
  ): Promise<Profile> {
    const profile = this.profilesRepo.create({
      ownerUserId: dto.ownerUserId,
      createdByUserId: adminUserId,
      status: ProfileStatus.IN_PROGRESS,
    });
    return this.profilesRepo.save(profile);
  }

  //get profile
  async getProfile(id: string): Promise<Profile> {
    const profile = await this.profilesRepo.findOne({
      where: { id },
      relations: ['steps'],
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }
  async upsertStep(
    profileId: string,
    dto: UpsertStepDto,
  ): Promise<ProfileStep> {
    return this.dataSource.transaction(async (manager) => {
      const profile = await manager.findOne(Profile, {
        where: { id: profileId },
        relations: ['steps'],
      });
      if (!profile) {
        throw new NotFoundException('Profile not found');
      }
      const registry = STEP_REGISTRY[dto.stepKey];
      if (!registry) {
        throw new BadRequestException('Invalid step');
      }

      // On COMPLETE, validate the payload against the step's DTO and
      // strip any keys not declared on it before persisting.
      let stepData: Record<string, any> = dto.data;
      if (dto.action === StepAction.COMPLETE) {
        const instance = plainToInstance(registry.dto, dto.data);
        const errors = await validate(instance, {
          whitelist: true,
          forbidNonWhitelisted: true,
        });
        if (errors.length > 0) {
          throw new BadRequestException(errors);
        }
        stepData = instanceToPlain(instance);
      }

      let step = await manager.findOne(ProfileStep, {
        where: {
          profileId,
          stepKey: dto.stepKey,
        },
      });
      if (!step) {
        step = manager.create(ProfileStep, {
          profileId,
          stepKey: dto.stepKey,
        });
      }
      step.data = stepData;
      step.status =
        dto.action === StepAction.COMPLETE
          ? ProfileStepStatus.COMPLETE
          : ProfileStepStatus.DRAFT;
      const savedStep = await manager.save(step);

      if (dto.action === StepAction.COMPLETE) {
        await this.recomputeProfileStatus(profileId, manager);
      }

      return savedStep;
    });
  }
  private async recomputeProfileStatus(
    profileId: string,
    manager: EntityManager,
  ): Promise<void> {
    const steps = await manager.find(ProfileStep, {
      where: { profileId },
    });
    const requiredStepKeys = Object.entries(STEP_REGISTRY)
      .filter(([_, value]) => value.required)
      .map(([key]) => key);

    const completedStepKeys = steps
      .filter((step) => step.status === ProfileStepStatus.COMPLETE)
      .map((step) => step.stepKey);

    const allCompleted = requiredStepKeys.every((key) =>
      completedStepKeys.includes(key as any),
    );

    await manager.update(Profile, profileId, {
      status: allCompleted
        ? ProfileStatus.COMPLETED
        : ProfileStatus.IN_PROGRESS,
    });
  }
}
