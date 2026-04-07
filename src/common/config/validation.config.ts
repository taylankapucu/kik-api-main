import {
  HttpException,
  HttpStatus,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    disableErrorMessages: process.env.NODE_ENV === 'production',
    exceptionFactory: (errors: ValidationError[]) => {
      const extractErrors = (validationErrors: ValidationError[]): string[] => {
        return validationErrors.flatMap((error, index) => {
          const mainError = error.constraints
            ? `${index + 1} ${error.property} alanı hatalı: ${Object.values(error.constraints).join(', ')}`
            : null;
          const childErrors = error.children?.length
            ? extractErrors(error.children)
            : [];

          return [mainError, ...childErrors].filter(Boolean);
        });
      };

      const messages = extractErrors(errors);
      return new HttpException(messages, HttpStatus.BAD_REQUEST);
    },
  });
}
