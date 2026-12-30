import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
export const API_ENABLED = new InjectionToken<boolean>('API_ENABLED');