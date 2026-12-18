import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HomePage } from './home';
import { DemoSession } from './travel.service';
import { PasswordToggleDirective, TrimDirective } from './travel-ui';

@Component({
  imports: [HomePage, ReactiveFormsModule, RouterLink, PasswordToggleDirective, TrimDirective],
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    <div inert><app-home [backdrop]="true" /></div>
    <div class="login-overlay">
      <section class="login-card" role="dialog" aria-modal="true" aria-labelledby="login-heading">
        <a class="close-login" routerLink="/" aria-label="Close login">×</a>
        <h2 id="login-heading">Log In to Your Account</h2>
        <form [formGroup]="credentials" (ngSubmit)="submit()">
          <label class="login-field">
            <span>Email address</span>
            <input appTrim type="email" formControlName="email" autocomplete="username" placeholder="you@example.com"
              [attr.aria-invalid]="emailError() ? 'true' : null" [attr.aria-describedby]="emailError() ? 'login-email-error' : null">
            <svg class="icon"><use href="#mail"/></svg>
          </label>
          @if (emailError()) { <p id="login-email-error" class="field-error">Enter a valid email address.</p> }

          <div class="login-field">
            <label for="travel-password">Password</label>
            <input id="travel-password" [type]="toggle.visible() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" placeholder="Enter your password"
              [attr.aria-invalid]="passwordError() ? 'true' : null" [attr.aria-describedby]="passwordError() ? 'login-password-error' : null">
            <button appPasswordToggle #toggle="passwordToggle" [attr.aria-pressed]="toggle.visible()"><svg class="icon"><use href="#eye"/></svg></button>
          </div>
          @if (passwordError()) { <p id="login-password-error" class="field-error">Use at least 8 characters.</p> }
          <p class="demo-note">Demo login. Use any valid email and a sample password with at least 8 characters.</p>
          <button class="button" type="submit">Log In</button>
        </form>
      </section>
    </div>
  `,
})
export class LoginPage {
  private readonly router = inject(Router);
  private readonly session = inject(DemoSession);
  protected readonly credentials = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected emailError() {
    const email = this.credentials.controls.email;
    return email.touched && email.invalid;
  }

  protected passwordError() {
    const password = this.credentials.controls.password;
    return password.touched && password.invalid;
  }

  protected close() {
    void this.router.navigateByUrl('/');
  }

  protected submit() {
    const { email, password } = this.credentials.controls;
    email.setValue(email.value.trim());
    this.credentials.markAllAsTouched();
    if (this.credentials.invalid) return;
    this.session.signIn(email.value);
    password.reset();
    this.close();
  }
}
