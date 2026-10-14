export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}