import { Component, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-card-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `<input type="text" [value]="value" (input)="onInput($any($event.target).value)" placeholder="1234 5678 9012 3456" />`,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CardInputComponent), multi: true }]
})
export class CardInputComponent implements ControlValueAccessor {
  value = '';
  onChange: (value: string) => void = () => undefined;
  onTouched: () => void = () => undefined;

  writeValue(value: string): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(_isDisabled: boolean): void {
    return;
  }

  onInput(value: string): void {
    this.value = value;
    this.onChange(value);
  }
}
