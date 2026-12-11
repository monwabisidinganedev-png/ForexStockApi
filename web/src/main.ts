import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { API_BASE_URL } from './app/services/api-config';
import { isDevMode } from '@angular/core';

fetch('/assets/runtime-config.json')
  .then((response) => (response.ok ? response.json() : {}))
  .catch(() => ({}))
  .then((config: { apiBaseUrl?: string }) =>
    bootstrapApplication(AppComponent, {
      ...appConfig,
      providers: [
        ...appConfig.providers,
        {
          provide: API_BASE_URL,
          useValue: isDevMode() ? '/api' : config.apiBaseUrl || '/api',
        },
      ],
    })
  )
  .catch((err) => console.error(err));
