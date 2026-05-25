import { OmitType } from '@nestjs/mapped-types';
import { CreateUserDto } from '../../users/dto/create-user.dto';

// Registration is public — never let the client choose its own role.
export class RegisterDto extends OmitType(CreateUserDto, ['role'] as const) {}
