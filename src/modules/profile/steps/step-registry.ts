import { ProfileStepKey } from 'src/common/enums/profile-step-key.enum';
import { StepDefinition } from './step-definition.interface';
import { BasicStepInfoDto } from '../dto/basic-info-step.dto';
import { PreferencesStepDto } from '../dto/preferences-step.dto';
import { EmploymentStepDto } from '../dto/employment-step.dto';
import { ContactStepDto } from '../dto/contact-step.dto';

export const STEP_REGISTRY: Record<ProfileStepKey, StepDefinition> = {
  [ProfileStepKey.BASIC_INFO]: {
    dto: BasicStepInfoDto,
    required: true,
  },
  [ProfileStepKey.CONTACT]: {
    dto: ContactStepDto,
    required: true,
  },

  [ProfileStepKey.EMPLOYMENT]: {
    dto: EmploymentStepDto,
    required: true,
  },

  [ProfileStepKey.PREFERENCES]: {
    dto: PreferencesStepDto,
    required: false,
  },
};
