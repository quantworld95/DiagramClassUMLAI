export class ResponseDto<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;

  constructor(success: boolean, data?: T, message?: string, error?: string) {
    this.success = success;
    this.data = data;
    this.message = message;
    this.error = error;
  }

  static success<T>(data: T, message?: string): ResponseDto<T> {
    return new ResponseDto(true, data, message);
  }

  static error(message: string, error?: string): ResponseDto<null> {
    return new ResponseDto(false, null, message, error);
  }
}
