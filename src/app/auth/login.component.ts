import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { AuthSession, AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush // OnPush keeps the form responsive during the simulated auth delay.
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService
      .login(this.loginForm.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (session: AuthSession) => {
          const targetRoute = session.user.role === 'admin' ? '/admin' : '/shop';
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          void this.router.navigate([returnUrl ?? targetRoute], { replaceUrl: true });
        },
        error: () => {
          this.errorMessage.set('Invalid email or password. Try one of the seeded mock users.');
        }
      });
  }

  getEmailErrors(): string[] {
    const control = this.loginForm.controls.email;

    if (!control.touched && !control.dirty) {
      return [];
    }

    const errors: string[] = [];

    if (control.hasError('required')) {
      errors.push('Email is required.');
    }

    if (control.hasError('email')) {
      errors.push('Enter a valid email address.');
    }

    return errors;
  }

  getPasswordErrors(): string[] {
    const control = this.loginForm.controls.password;

    if (!control.touched && !control.dirty) {
      return [];
    }

    const errors: string[] = [];

    if (control.hasError('required')) {
      errors.push('Password is required.');
    }

    if (control.hasError('minlength')) {
      errors.push('Password must be at least 6 characters long.');
    }

    return errors;
  }
}
