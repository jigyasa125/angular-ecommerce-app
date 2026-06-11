import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-landing-route',
  standalone: true,
  template: ''
})
export class LandingRouteComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/login'], {
        queryParams: {
          returnUrl: '/'
        },
        replaceUrl: true
      });
      return;
    }

    const targetRoute = this.authService.role() === 'admin' ? '/admin' : '/shop/products';
    void this.router.navigate([targetRoute], { replaceUrl: true });
  }
}
