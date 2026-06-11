import { ValidatorFn } from '@angular/forms';

export interface DynamicFieldConfig {
  key: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'date';
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  validators?: ValidatorFn[];
  visibleWhen?: string;
}
