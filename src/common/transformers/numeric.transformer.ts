import { ValueTransformer } from 'typeorm';

/**
 * Postgres `decimal`/`numeric` columns are returned as strings by the driver.
 * This transformer keeps them as JS numbers on the entity.
 */
export class ColumnNumericTransformer implements ValueTransformer {
  to(value: number): number {
    return value;
  }

  from(value: string | null): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    return parseFloat(value);
  }
}
