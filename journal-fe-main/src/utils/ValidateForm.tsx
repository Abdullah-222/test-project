import { ZodSchema, ZodError } from 'zod';

export type ValidationSuccess<T> = { success: true; data: T };
export type ValidationFailure = { success: false; errors: Record<string, string> };

export async function validateWithSchema<T>(
  schema: ZodSchema<T>,
  data: unknown
): Promise<ValidationSuccess<T> | ValidationFailure> {
  try {
    const validated = await schema.parseAsync(data);
    return { success: true, data: validated };
  } catch (err) {
    if (err instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      err.errors.forEach(e => {
        const key = String(e.path[0] ?? 'form');
        fieldErrors[key] = e.message;
      });
      return { success: false, errors: fieldErrors };
    }
    return { success: false, errors: { form: 'An unexpected error occurred' } };
  }
}