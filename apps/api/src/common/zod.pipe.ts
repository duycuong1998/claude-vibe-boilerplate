import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

/** Validates input with a schema from @app/shared. Usage: `@Body(new ZodPipe(schema))`. */
export class ZodPipe<T> implements PipeTransform<unknown, T> {
  /**
   * Binds the pipe to a schema.
   *
   * @param schema - Schema the input must match.
   */
  constructor(private readonly schema: z.ZodType<T>) {}

  /**
   * Validates and converts the input.
   *
   * @param value - Raw data from the body, query or path.
   * @returns Validated data without unknown fields.
   * @throws BadRequestException with the first validation message when the data is invalid.
   */
  transform(value: unknown): T {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;
    throw new BadRequestException(result.error.issues[0]?.message ?? 'Invalid data');
  }
}
