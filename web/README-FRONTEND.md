# Forex Stock API - Angular Frontend

A modern, responsive Angular frontend for the ForexStockApi backend.

## Features

- **Provider Management**: View all available market data providers
- **Price Series Management**: Query price series data; the add form is not yet connected to a backend write endpoint
- **Predictions**: Run ML predictions and view prediction results
- **Trading Advice**: Get buy/sell/hold advice based on predictions
- **Provider State Monitoring**: Track provider status, rate limits, and fallback states
- **System Diagnostics**: Run comprehensive system diagnostics
- **Health Monitoring**: Check API and database health status
- **Mock Mode**: Toggle mock mode for testing

## Prerequisites

- Node.js 18+ and npm
- Angular CLI 17+

## Installation

```bash
cd web
npm ci
```

## Development

```bash
npm start
```

Navigate to `http://localhost:4200/`. The npm start script uses the development proxy, which forwards `/api` calls to `http://localhost:5137`; start the backend on that port in a separate terminal.

## Build

```bash
npm run build
```

The production build artifacts will be stored under `dist/`. A successful build (exit code `0`) verifies Angular compilation and bundling, but does not verify connectivity to the backend.

## Testing and verification

There are currently no `*.spec.ts` frontend test files. Use the build as the automated frontend check:

```bash
npm run build
```

From the repository root, Cake runs this frontend check together with the backend tests:

```powershell
dotnet tool restore
dotnet tool run dotnet-cake -- build.cake --target=Verify --configuration=Release
```

For a simple end-to-end smoke test:

1. Start the API from the repository root with `dotnet run --project server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --urls http://localhost:5137`.
2. From `web`, run `npm start`.
3. Open `http://localhost:4200`; confirm the dashboard renders and health, providers, and diagnostics load.
4. Try an available panel action (for example refreshing providers or toggling mock mode) and confirm it returns a result. If the API is stopped, confirm the UI shows an error instead of appearing to succeed.

For backend endpoint checks and expected responses, see [the backend testing instructions](../server/README-BACKEND.md#testing).
For REA flow-tracing ideas and current limitations, see [the REA flow guide](../ROOT_README.md#rea-reverse-engineer-and-try-existing-flows).

## API Configuration

Update the API URL in `src/app/services/api.service.ts` if your backend is running on a different host/port:

```typescript
private apiUrl = 'http://localhost:5000/api';
```

## Structure

```
web/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── dashboard/          # Main dashboard component
│   │   │   ├── providers-panel/    # Providers panel
│   │   │   ├── price-series-panel/ # Price series panel
│   │   │   ├── predictions-panel/  # Predictions panel
│   │   │   ├── advice-panel/       # Advice panel
│   │   │   ├── provider-state-panel/  # Provider state panel
│   │   │   └── diagnostics-panel/  # Diagnostics panel
│   │   ├── services/
│   │   │   └── api.service.ts      # API communication service
│   │   ├── models/
│   │   │   └── index.ts            # TypeScript DTOs
│   │   ├── app.component.ts        # Root component
│   │   ├── app.config.ts           # App configuration
│   │   └── app.routes.ts           # Routes
│   ├── index.html
│   ├── main.ts
│   └── styles.css                  # Global styles
│
├── package.json
├── tsconfig.json
├── angular.json
└── README.md
```

## Available Panels

### Providers Panel
- Display all available market data providers
- Refresh provider list

### Price Series Panel
- Query price series by symbol
- The add form currently calls `POST /api/priceseries`, but the API does not expose that endpoint yet
- View OHLCV data in table format

### Predictions Panel
- Query predictions by symbol
- Run new predictions with symbol and provider selection
- View prediction results with buy/sell/hold labels
- Color-coded result badges

### Advice Panel
- Query trading advice by symbol
- View detailed advice with reasons
- Decision cards with color coding (Buy, Sell, Hold, Ignore)

### Provider State Panel
- View all provider states
- Monitor rate limits and fallback status
- Edit provider state configurations
- Update provider health and message

### Diagnostics Panel
- Run comprehensive system diagnostics
- View diagnostics results in JSON format

## Error Handling

All components include comprehensive error handling with user-friendly error messages displayed when API calls fail.

## CORS Configuration

Ensure your backend API has CORS enabled for `http://localhost:4200`:

In your `.NET` startup configuration, add:

```csharp
services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", builder =>
    {
        builder.WithOrigins("http://localhost:4200")
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

app.UseCors("AllowAngularApp");
```

## License

MIT
