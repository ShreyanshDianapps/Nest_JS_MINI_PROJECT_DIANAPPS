import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProfilesController } from './profile.controller';
import { ProfileService } from './profile.service';

import { Profile } from './entities/profile.entity';
import { ProfileStep } from './entities/profile-step.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Profile, ProfileStep])],
  controllers: [ProfilesController],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfilesModule {}
