import { Exclude, Expose } from 'class-transformer';
import { ProductCategory } from '../../../common/enums/product-category.enum';

/** Public shape of a Product in API responses. */
@Exclude()
export class ProductResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  description: string;

  @Expose()
  price: number;

  @Expose()
  stock: number;

  @Expose()
  category: ProductCategory;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
