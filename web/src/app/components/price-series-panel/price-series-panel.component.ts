import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PriceSeriesDto } from '../../models';

@Component({
  selector: 'app-price-series-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './price-series-panel.component.html',
  styleUrls: ['./price-series-panel.component.css'],
})
export class PriceSeriesPanelComponent {
  searchSymbol = '';
  priceSeries: PriceSeriesDto[] = [];
  loading = false;
  error = '';

  constructor(private apiService: ApiService) {}

  getPriceSeries(): void {
    if (!this.searchSymbol.trim()) {
      this.error = 'Please enter a symbol';
      return;
    }
    this.loading = true;
    this.error = '';
    this.apiService.getPriceSeries(this.searchSymbol).subscribe({
      next: (data) => {
        this.priceSeries = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load price series: ' + err.message;
        this.loading = false;
      },
    });
  }
}
