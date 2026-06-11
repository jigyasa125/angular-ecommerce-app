import { ChangeDetectionStrategy, Component, Input, OnChanges, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DynamicFieldConfig } from './dynamic-form.models';

@Component({
  selector: 'app-dynamic-form-renderer',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './dynamic-form-renderer.component.html',
  styleUrl: './dynamic-form-renderer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DynamicFormRendererComponent implements OnChanges {
  @Input({ required: true }) config: DynamicFieldConfig[] = [];
  @Input({ required: true }) form!: FormGroup;

  private readonly fb = inject(FormBuilder);

  ngOnChanges(): void {
    for (const field of this.config) {
      if (!this.form.get(field.key)) {
        this.form.addControl(field.key, this.fb.control('', field.validators ?? []));
      }
    }
  }

  isVisible(field: DynamicFieldConfig): boolean {
    if (!field.visibleWhen) {
      return true;
    }

    try {
      const validator = new Function('form', `return ${field.visibleWhen};`) as (form: FormGroup) => boolean;
      return validator(this.form);
    } catch {
      return true;
    }
  }
}
