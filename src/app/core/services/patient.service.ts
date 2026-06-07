import { Injectable } from '@angular/core';

import { MOCK_PATIENT } from '../data/care.mock';
import type { Patient } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  getCurrentPatient(): Patient {
    return MOCK_PATIENT;
  }
}
