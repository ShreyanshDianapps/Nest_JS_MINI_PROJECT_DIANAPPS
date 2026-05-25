import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { plainToInstance, type ClassConstructor } from 'class-transformer';
import { map, Observable } from 'rxjs';

/**
 * Route/controller decorator that maps the handler's return value into the
 * given response DTO. Only fields marked @Expose() on the DTO survive — the
 * entity is never leaked directly.
 *
 *   @Serialize(UserResponseDto)
 *   @Get(':id')
 *   findOne() { ... }
 */
export function Serialize<T>(dto: ClassConstructor<T>) {
  return UseInterceptors(new SerializeInterceptor(dto));
}

@Injectable()
export class SerializeInterceptor<T> implements NestInterceptor {
  constructor(private readonly dto: ClassConstructor<T>) {}

  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const toDto = (value: unknown) =>
      plainToInstance(this.dto, value, {
        // Drop any property not explicitly @Expose()'d on the DTO.
        excludeExtraneousValues: true,
      });

    return next.handle().pipe(
      map((data) => {
        // Paginated result { data: [...], meta: {...} } — serialize the rows
        // but leave the meta block untouched.
        if (
          data &&
          typeof data === 'object' &&
          Array.isArray((data as { data?: unknown }).data) &&
          (data as { meta?: unknown }).meta
        ) {
          const paginated = data as { data: unknown[]; meta: unknown };
          return { ...paginated, data: toDto(paginated.data) };
        }
        return toDto(data);
      }),
    );
  }
}
