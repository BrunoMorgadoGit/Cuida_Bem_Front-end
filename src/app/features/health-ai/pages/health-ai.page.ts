import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AppStateComponent, PageShellComponent } from '../../../shared/components';
import { sanitizeText, trackById } from '../../../shared/utils';
import type { HealthObservation, HealthObservationDraft, HealthTool } from '../models';
import { HealthAiService } from '../services/health-ai.service';

interface FeedbackState {
  type: 'error' | 'success';
  title: string;
  message: string;
}

@Component({
  selector: 'app-health-ai',
  standalone: true,
  imports: [AppStateComponent, CommonModule, PageShellComponent, ReactiveFormsModule],
  templateUrl: './health-ai.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HealthAiPage {
  private readonly healthAiService = inject(HealthAiService);

  readonly observationOptions = this.healthAiService.getObservationOptions();
  readonly trackByObservationId = trackById<HealthObservation>;
  readonly behaviorForm = new FormGroup({
    note: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(600)]
    })
  });
  readonly vitalsForm = new FormGroup({
    bloodPressure: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(18), Validators.pattern(/^\d{2,3}\/\d{2,3}(?:\s?mmHg)?$/i)]
    }),
    temperature: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(8), Validators.pattern(/^(3[0-9]|4[0-3])([,.]\d)?\s?°?C?$/i)]
    }),
    glucose: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(14), Validators.pattern(/^\d{2,3}(?:\s?mg\/dL)?$/i)]
    })
  });

  selectedTool: HealthTool = 'skin';

  feedback: FeedbackState | null = null;

  get selectedObservationId(): string {
    return this.selectedObservation?.id ?? '';
  }

  get selectedObservation(): HealthObservation | undefined {
    return this.observationOptions.find((option) => option.tool === this.selectedTool);
  }

  get captureInstructions(): readonly string[] {
    const instructions: Record<'skin' | 'excretions', readonly string[]> = {
      skin: [
        'Mantenha 20-30 cm de distancia da lesao',
        'Use boa iluminacao - prefira luz natural',
        'Centralize a area afetada no quadro',
        'Inclua referencia de tamanho (ex: moeda)'
      ],
      excretions: [
        'Fotografe em fundo branco ou neutro',
        'Boa iluminacao - evite sombras',
        'Mostre cor e consistencia claramente',
        'Inclua contexto do recipiente para escala'
      ]
    };

    return this.selectedTool === 'skin' || this.selectedTool === 'excretions'
      ? instructions[this.selectedTool]
      : [];
  }

  get behaviorInstructions(): readonly string[] {
    return [
      'Descreva com detalhes os sintomas observados',
      'Indique quando comecou e duracao',
      'Se gravar video, mantenha camera estavel',
      'Registre horario e condicoes ambientais'
    ];
  }

  selectObservation(option: HealthObservation): void {
    this.selectTool(option.tool);
  }

  selectTool(tool: HealthTool): void {
    this.selectedTool = tool;
    this.feedback = null;
  }

  chooseCaptureSource(source: 'camera' | 'gallery'): void {
    const sourceLabel = source === 'camera' ? 'Camera' : 'Galeria';
    this.feedback = {
      type: 'success',
      title: `${sourceLabel} selecionada`,
      message: 'A captura sera conectada ao fluxo de IA quando os servicos de midia estiverem ativos.'
    };
  }

  analyzeImage(): void {
    this.feedback = {
      type: 'success',
      title: 'Imagem pronta para analise',
      message: 'A imagem sera enviada para analise quando a API estiver conectada.'
    };
  }

  sendBehaviorVideo(): void {
    this.feedback = {
      type: 'success',
      title: 'Video preparado',
      message: 'O video sera anexado ao registro quando o envio de midia estiver conectado.'
    };
  }

  submitBehavior(): void {
    this.behaviorForm.controls.note.setValue(sanitizeText(this.behaviorForm.controls.note.value, 600));

    if (this.behaviorForm.invalid) {
      this.behaviorForm.markAllAsTouched();
      this.feedback = {
        type: 'error',
        title: 'Revise o comportamento',
        message: 'Descreva o comportamento observado antes de salvar ou analisar.'
      };
      return;
    }

    const draft: HealthObservationDraft = {
      observationTypeId: this.selectedObservationId,
      note: this.behaviorForm.controls.note.value
    };
    this.healthAiService.saveObservationDraft(draft);
    this.feedback = {
      type: 'success',
      title: 'Comportamento registrado',
      message: 'O registro ficou pronto para analise quando a API estiver conectada.'
    };
  }

  submitVitals(): void {
    this.vitalsForm.controls.bloodPressure.setValue(sanitizeText(this.vitalsForm.controls.bloodPressure.value, 18));
    this.vitalsForm.controls.temperature.setValue(sanitizeText(this.vitalsForm.controls.temperature.value, 8));
    this.vitalsForm.controls.glucose.setValue(sanitizeText(this.vitalsForm.controls.glucose.value, 14));

    const values = this.vitalsForm.getRawValue();
    const hasAnyValue = Object.values(values).some((value) => value.trim().length > 0);

    if (!hasAnyValue) {
      this.feedback = {
        type: 'error',
        title: 'Informe os sinais vitais',
        message: 'Preencha ao menos um valor medido antes de analisar.'
      };
      return;
    }

    if (this.vitalsForm.invalid) {
      this.vitalsForm.markAllAsTouched();
      this.feedback = {
        type: 'error',
        title: 'Revise os sinais vitais',
        message: 'Use formatos validos, como 140/90 mmHg, 37,5 °C ou 145 mg/dL.'
      };
      return;
    }

    this.feedback = {
      type: 'success',
      title: 'Sinais vitais preparados',
      message: 'Os valores ficaram prontos para analise quando a API estiver conectada.'
    };
  }

  vitalError(controlName: 'bloodPressure' | 'temperature' | 'glucose'): string {
    const control = this.vitalsForm.controls[controlName];

    if (!control.invalid || !control.touched) {
      return '';
    }

    if (control.hasError('maxlength')) {
      return 'Use um valor mais curto.';
    }

    return 'Informe um valor em formato valido.';
  }

  behaviorError(): string {
    const control = this.behaviorForm.controls.note;

    if (!control.invalid || !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Descreva a observacao.';
    }

    if (control.hasError('minlength')) {
      return 'Escreva pelo menos 10 caracteres.';
    }

    if (control.hasError('maxlength')) {
      return 'Use no maximo 600 caracteres.';
    }

    return 'Revise este campo.';
  }
}
