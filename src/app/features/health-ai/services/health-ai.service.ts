import { Injectable } from '@angular/core';

import { MOCK_HEALTH_OBSERVATIONS } from '../data/health-ai.mock';
import type { HealthObservation, HealthObservationDraft } from '../models';

@Injectable({
  providedIn: 'root'
})
export class HealthAiService {
  getObservationOptions(): readonly HealthObservation[] {
    return MOCK_HEALTH_OBSERVATIONS;
  }

  saveObservationDraft(_draft: HealthObservationDraft): void {
    // Placeholder for future persistence.
  }
}
