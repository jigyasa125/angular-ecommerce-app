import { Validators } from '@angular/forms';
import { DynamicFieldConfig } from '../shared/dynamic-form/dynamic-form.models';

export const CHECKOUT_FORM_CONFIG: DynamicFieldConfig[] = [
  { key: 'fullName', label: 'Full name', type: 'text', validators: [Validators.required] },
  { key: 'email', label: 'Email', type: 'email', validators: [Validators.required, Validators.email] },
  { key: 'phone', label: 'Phone', type: 'tel', validators: [Validators.required] },
  { key: 'address1', label: 'Address line 1', type: 'text', validators: [Validators.required] },
  { key: 'address2', label: 'Address line 2', type: 'text' },
  { key: 'city', label: 'City', type: 'text', validators: [Validators.required] },
  { key: 'country', label: 'Country', type: 'select', validators: [Validators.required], options: [
    { label: 'India', value: 'India' },
    { label: 'USA', value: 'USA' },
    { label: 'UK', value: 'UK' }
  ] },
  { key: 'sameAsDelivery', label: 'Billing same as delivery', type: 'checkbox' },
  { key: 'billingAddress1', label: 'Billing address line 1', type: 'text', visibleWhen: '!form.get("sameAsDelivery")?.value' },
  { key: 'billingCity', label: 'Billing city', type: 'text', visibleWhen: '!form.get("sameAsDelivery")?.value' }
];
