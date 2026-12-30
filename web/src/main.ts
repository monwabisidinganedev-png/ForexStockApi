import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { API_BASE_URL, API_ENABLED } from './app/services/api-config';
import { isDevMode } from '@angular/core';

interface RuntimeConfig {
  apiBaseUrl?: string;
  apiEnabled?: boolean;
}

fetch('/assets/runtime-config.json')
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Runtime configuration request failed: ${response.status}`);
    }
    return response.json() as Promise<RuntimeConfig>;
  })
  .catch((error: unknown): RuntimeConfig => {
    console.error('Unable to load runtime configuration; API access is disabled.', error);
    return { apiEnabled: false };
  })
  .then((config) => {
    const apiEnabled = isDevMode() || config.apiEnabled === true;
    const apiBaseUrl = isDevMode()
      ? '/api'
      : apiEnabled
        ? config.apiBaseUrl || '/api'
        : '';

    return bootstrapApplication(AppComponent, {
      ...appConfig,
      providers: [
        ...appConfig.providers,
        {
          provide: API_BASE_URL,
          useValue: apiBaseUrl,
        },
        {
          provide: API_ENABLED,
          useValue: apiEnabled,
        },
      ],
    });
  })
  .catch((err) => console.error(err));
