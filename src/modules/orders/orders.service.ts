import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../../common/dto/pagination.dto';

/** Rounds to 2 decimal places to avoid floating-point money drift. */
const round2 = (value: number): number => Math.round(value * 100) / 100;

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Creates an order in a single transaction: validates each product,
   * checks stock, decrements it, and computes line/order totals. If any
   * line fails, the whole transaction rolls back — no partial stock change.
   */
  async create(userId: string, dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const items: OrderItem[] = [];
      let totalAmount = 0;

      for (const line of dto.items) {
        const product = await manager.findOne(Product, {
          where: { id: line.productId },
        });
        if (!product) {
          throw new NotFoundException(`Product ${line.productId} not found`);
        }
        if (!product.isActive) {
          throw new BadRequestException(
            `Product "${product.name}" is not available`,
          );
        }
        if (product.stock < line.quantity) {
          throw new BadRequestException(
            `Insufficient stock for "${product.name}" (available: ${product.stock})`,
          );
        }

        product.stock -= line.quantity;
        await manager.save(product);

        const subtotal = round2(product.price * line.quantity);
        totalAmount += subtotal;

        items.push(
          manager.create(OrderItem, {
            productId: product.id,
            quantity: line.quantity,
            unitPrice: product.price,
            subtotal,
          }),
        );
      }

      const order = manager.create(Order, {
        userId,
        status: OrderStatus.PENDING,
        totalAmount: round2(totalAmount),
        items,
      });
      return manager.save(order);
    });
  }

  /** Paginated order list. Non-admins are scoped to their own orders. */
  async findAll(
    query: QueryOrderDto,
    currentUser: User,
  ): Promise<PaginatedResult<Order>> {
    const { page, limit, sortOrder, status } = query;

    const qb = this.ordersRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items');

    if (currentUser.role !== UserRole.ADMIN) {
      qb.andWhere('order.userId = :userId', { userId: currentUser.id });
    }
    if (status) {
      qb.andWhere('order.status = :status', { status });
    }

    qb.orderBy('order.createdAt', sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string, currentUser: User): Promise<Order> {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    if (
      currentUser.role !== UserRole.ADMIN &&
      order.userId !== currentUser.id
    ) {
      throw new ForbiddenException('You do not have access to this order');
    }
    return order;
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    order.status = status;
    return this.ordersRepo.save(order);
  }
}
