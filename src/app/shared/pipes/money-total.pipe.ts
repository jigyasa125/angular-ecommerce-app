import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'moneyTotal',
  standalone: true,
  pure: true
})
export class MoneyTotalPipe implements PipeTransform {
  transform(subtotal: number, taxRate = 0.08): { tax: number; grandTotal: number } {
    const tax = subtotal * taxRate;
    return {
      tax,
      grandTotal: subtotal + tax
    };
  }
}
