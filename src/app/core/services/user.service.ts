import { Injectable } from '@angular/core';

import type { AppUser } from '../models';

const DEFAULT_USER: AppUser = {
  id: 'user-demo',
  name: 'Cuidador Exemplo',
  role: 'family',
  relatedElderlyIds: ['patient-demo']
};

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private currentUser: AppUser = DEFAULT_USER;

  getCurrentUser(): AppUser {
    return this.currentUser;
  }

  setCurrentUser(user: AppUser): void {
    this.currentUser = user;
  }
}
