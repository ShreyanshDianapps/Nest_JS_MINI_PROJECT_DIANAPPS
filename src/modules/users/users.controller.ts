import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/role.guard';
import { Roles } from '../../common/decorators/role.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { User } from './entities/user.entity';
import { Serialize } from '../../common/interceptors/serialize.interceptor';
import { UserResponseDto } from './dto/user-response.dto';
import { QueryUserDto } from './dto/query-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard) // ALL routes require login
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users/me — Current user's profile
  @Get('me')
  @Serialize(UserResponseDto)
  getProfile(@CurrentUser() user: User) {
    return user;
  }

  // PATCH /users/me — Update current user's profile
  @Patch('me')
  @Serialize(UserResponseDto)
  updateProfile(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user.id, dto);
  }

  // GET /users — Admin only: list all users
  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Serialize(UserResponseDto)
  findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  // GET /users/:id — Admin only: get any user
  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Serialize(UserResponseDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findById(id);
  }

  // DELETE /users/:id — Admin only: delete user
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
