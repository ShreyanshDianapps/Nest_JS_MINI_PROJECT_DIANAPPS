import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ProfileService } from './profile.service';

import { CreateProfileDto } from './dto/create-profile.dto';
import { UpsertStepDto } from './dto/upsert-step.dto';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/role.guard';
import { Roles } from '../../common/decorators/role.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';
import { Serialize } from '../../common/interceptors/serialize.interceptor';
import { ProfileResponseDto } from './dto/profile-response.dto';
import { ProfileStepResponseDto } from './dto/profile-step-response.dto';

@Controller('profiles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ProfilesController {
  constructor(private readonly profilesService: ProfileService) {}

  @Post()
  @Serialize(ProfileResponseDto)
  createProfile(@CurrentUser() admin: User, @Body() dto: CreateProfileDto) {
    return this.profilesService.createProfile(dto, admin.id);
  }

  @Get(':id')
  @Serialize(ProfileResponseDto)
  getProfile(@Param('id', ParseUUIDPipe) id: string) {
    return this.profilesService.getProfile(id);
  }

  @Post(':id/steps')
  @Serialize(ProfileStepResponseDto)
  upsertStep(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertStepDto,
  ) {
    return this.profilesService.upsertStep(id, dto);
  }
}
