import { Exclude, Expose } from 'class-transformer';

/** Public shape of a single line item in an order. */
@Exclude()
export class OrderItemResponseDto {
  @Expose()
  id: string;

  @Expose()
  productId: string;

  @Expose()
  quantity: number;

  @Expose()
  unitPrice: number;

  @Expose()
  subtotal: number;
}
