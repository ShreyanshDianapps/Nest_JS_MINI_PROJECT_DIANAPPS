import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/role.guard';
import { Roles } from '../../common/decorators/role.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';
import { Serialize } from '../../common/interceptors/serialize.interceptor';

@Controller('orders')
@UseGuards(JwtAuthGuard) // ALL routes require login
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST /orders — Any user: place an order for themselves
  @Post()
  @Serialize(OrderResponseDto)
  create(@CurrentUser() user: User, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(user.id, dto);
  }

  // GET /orders — Paginated list (own orders, or all for admins)
  @Get()
  @Serialize(OrderResponseDto)
  findAll(@CurrentUser() user: User, @Query() query: QueryOrderDto) {
    return this.ordersService.findAll(query, user);
  }

  // GET /orders/:id — Single order (own, or any for admins)
  @Get(':id')
  @Serialize(OrderResponseDto)
  findOne(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id, user);
  }

  // PATCH /orders/:id/status — Admin only: advance an order's status
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Serialize(OrderResponseDto)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto.status);
  }
}
