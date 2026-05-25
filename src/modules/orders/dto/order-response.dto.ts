import { Exclude, Expose, Type } from 'class-transformer';
import { OrderStatus } from '../../../common/enums/order-status.enum';
import { OrderItemResponseDto } from './order-item-response.dto';

/** Public shape of an Order (with its line items) in API responses. */
@Exclude()
export class OrderResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  status: OrderStatus;

  @Expose()
  totalAmount: number;

  @Expose()
  @Type(() => OrderItemResponseDto)
  items: OrderItemResponseDto[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
