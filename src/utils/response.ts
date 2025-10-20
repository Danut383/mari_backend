export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
    public data: any = null
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const successResponse = <T>(
  data: T,
  message: string = 'Operación exitosa'
) => ({
  success: true,
  message,
  data,
});

export const errorResponse = (
  message: string = 'Error en la operación',
  statusCode: number = 400,
  error: any = null
) => ({
  success: false,
  message,
  statusCode,
  error,
});