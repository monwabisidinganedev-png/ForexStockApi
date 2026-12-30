import { Component, Inject } from '@angular/core';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProvidersComponent } from './components/providers-panel/providers-panel.component';
import { PriceSeriesPanelComponent } from './components/price-series-panel/price-series-panel.component';
import { PredictionsPanelComponent } from './components/predictions-panel/predictions-panel.component';
import { AdvicePanelComponent } from './components/advice-panel/advice-panel.component';
import { ProviderStatePanelComponent } from './components/provider-state-panel/provider-state-panel.component';
import { DiagnosticsPanelComponent } from './components/diagnostics-panel/diagnostics-panel.component';
import { API_ENABLED } from './services/api-config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    DashboardComponent,
    ProvidersComponent,
    PriceSeriesPanelComponent,
    PredictionsPanelComponent,
    AdvicePanelComponent,
    ProviderStatePanelComponent,
    DiagnosticsPanelComponent,
  ],
  template: `
    @if (apiEnabled) {
      <app-dashboard></app-dashboard>
    } @else {
      <main class="api-disabled" role="status">
        <h1>API-backed features are unavailable</h1>
        <p>
          This deployment is configured without an API. Pull-request previews do not
          call the production API. If this is the production site, check its runtime
          API configuration.
        </p>
      </main>
    }
  `,
  styles: [
    `
      .api-disabled {
        max-width: 44rem;
        margin: 4rem auto;
        padding: 2rem;
        border: 1px solid #d6a700;
        border-radius: 0.5rem;
        background: #fff8d6;
        color: #333;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        line-height: 1.5;
      }

      .api-disabled h1 {
        margin-bottom: 0.75rem;
        font-size: 1.5rem;
      }
    `,
  ],
})
export class AppComponent {
  constructor(@Inject(API_ENABLED) readonly apiEnabled: boolean) {}
}
