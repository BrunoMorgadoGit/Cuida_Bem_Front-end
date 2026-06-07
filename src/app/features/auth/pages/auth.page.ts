import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import type { AuthMode } from '../../../core/models';
import { AppStateComponent } from '../../../shared/components';
import { sanitizeText, strongPasswordValidator } from '../../../shared/utils';

type AuthControlName = 'name' | 'email' | 'password';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [AppStateComponent, CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './auth.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly mode: AuthMode = this.route.snapshot.data['mode'] === 'register' ? 'register' : 'login';
  readonly authForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: this.mode === 'register'
        ? [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(80),
            Validators.pattern(/^[A-Za-zÀ-ÿ' -]+$/)
          ]
        : []
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(254)]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: this.mode === 'register'
        ? [Validators.required, Validators.maxLength(128), strongPasswordValidator()]
        : [Validators.required, Validators.minLength(6), Validators.maxLength(128)]
    })
  });
  submitAttempted = false;

  get isRegister(): boolean {
    return this.mode === 'register';
  }

  get passwordAutocomplete(): 'current-password' | 'new-password' {
    return this.isRegister ? 'new-password' : 'current-password';
  }

  continue(): void {
    this.submitAttempted = true;
    this.authForm.controls.name.setValue(sanitizeText(this.authForm.controls.name.value, 80));
    this.authForm.controls.email.setValue(sanitizeText(this.authForm.controls.email.value, 254).toLowerCase());

    if (this.authForm.invalid) {
      this.authForm.markAllAsTouched();
      return;
    }

    // Autenticacao real sera conectada depois; nao persistimos tokens no front nesta fase visual.
    void this.router.navigateByUrl('/tabs/home');
  }

  fieldError(controlName: AuthControlName): string {
    const control = this.authForm.controls[controlName];

    if (!control.invalid || (!control.touched && !this.submitAttempted)) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Campo obrigatorio.';
    }

    if (control.hasError('email')) {
      return 'Informe um e-mail valido.';
    }

    if (control.hasError('minlength')) {
      return controlName === 'password' ? 'Use pelo menos 6 caracteres.' : 'Use pelo menos 3 caracteres.';
    }

    if (control.hasError('maxlength')) {
      return controlName === 'email' ? 'Use no maximo 254 caracteres.' : 'Use um texto mais curto.';
    }

    if (control.hasError('pattern')) {
      return 'Use apenas letras, espacos, apostrofo ou hifen.';
    }

    if (control.hasError('strongPassword')) {
      return 'Use 10+ caracteres com maiuscula, minuscula, numero e simbolo.';
    }

    return 'Revise este campo.';
  }

  hasFieldError(controlName: AuthControlName): boolean {
    return this.fieldError(controlName).length > 0;
  }
}
