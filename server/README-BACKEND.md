# ForexStockBot API - Backend

## Overview
This backend is a layered ASP.NET Core Web API that exposes endpoints for market data, predictions, advice, diagnostics, provider state, and health checks. It is a web-based evolution of the original ForexStockBot console app, with full support for ML, provider fallback, and database tracking.

## Getting Started

### Prerequisites
- .NET 10 SDK
- SQL Server (optional; the API uses in-memory storage when unavailable)
- (Optional) Docker for containerized DB

### Setup
1. Navigate to the backend directory:
   ```sh
   cd server
   ```

2. Run the SQL setup script to create the database and schema:
   ```sh
   # Windows
   .\start_and_setup_db.bat
   
   # Or manually run the SQL script located at:
   # sql/setup_schema.sql
   ```

3. Set `ConnectionStrings__DefaultConnection` as an environment variable for persistent SQL storage. If SQL is not configured or unavailable at startup, the API falls back to in-memory storage.
   ```

4. Build and run the API:
   ```sh
   dotnet build src/ForexStockBot.Api/ForexStockBot.Api.csproj
   dotnet run --project src/ForexStockBot.Api/ForexStockBot.Api.csproj
   ```

5. Access Swagger UI at `http://localhost:5000/swagger` (or the port configured).

### Testing

From the repository root, the Cake verification target runs backend tests and the frontend production build:

```powershell
dotnet tool restore
dotnet tool run dotnet-cake -- build.cake --target=Verify --configuration=Release
```

To run only backend tests through Cake:

```powershell
dotnet tool run dotnet-cake -- build.cake --target=Backend-Test --configuration=Release
```

From the repository root, run the backend integration tests:

```powershell
dotnet test server\ForexStockApi.sln
```

The current tests exercise `/api/health`, `/api/providers`, and `/api/diagnostics` through an in-memory test server. A passing run exits with code `0` and reports zero failed tests. To retain a test report:

```powershell
dotnet test server\ForexStockApi.sln --logger "trx;LogFileName=backend-tests.trx"
```

The TRX file is created under `server\tests\ForexStockBot.Api.Tests\TestResults`.

For a live smoke test, start the API from the repository root:

```powershell
dotnet run --project server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --urls http://localhost:5137
```

In another PowerShell terminal, call the endpoints:

```powershell
Invoke-RestMethod http://localhost:5137/api/health
Invoke-RestMethod http://localhost:5137/api/providers
Invoke-RestMethod http://localhost:5137/api/diagnostics
Invoke-RestMethod -Method Post "http://localhost:5137/api/mock/toggle?enabled=true"
Invoke-RestMethod -Method Post "http://localhost:5137/api/mock/toggle?enabled=false"
```

Expect successful HTTP responses and JSON output. With the development in-memory database, health should report both `ApiHealthy` and `DatabaseHealthy` as true. The mock endpoint should return `MockEnabled` matching the requested value. Swagger is also available at `http://localhost:5137/swagger` when enabled.

For REA-assisted tracing, see the flow table and prompt in [ROOT_README.md](../ROOT_README.md#rea-reverse-engineer-and-try-existing-flows). The prediction-to-advice flow can be tried with `MockProvider`; the price-series add flow and mock-mode provider effect have current implementation gaps noted there.

## API Endpoints

### Mock Control
- `POST /api/mock/toggle?enabled=true|false` — Enable/disable mock mode globally.

### Providers
- `GET /api/providers` — List all available market data providers.

### Price Series
- `GET /api/priceseries/{symbol}` — Get all price series for a symbol.

### Prediction
- `POST /api/predictionresult?symbol=SYMBOL&provider=PROVIDER` — Run a prediction for a symbol/provider. Also generates and stores advice.
- `GET /api/predictionresult/{symbol}` — Get all prediction results for a symbol.

### Advice
- `GET /api/advice/{symbol}` — Get all advice results for a symbol (auto-generated with predictions).

### Diagnostics
- `GET /api/diagnostics` — Run diagnostics for all providers and view their status.

### Provider State
- `GET /api/providerstate` — View all provider states (rate limits, fallback, etc).
- `GET /api/providerstate/{provider}` — View state for a specific provider.
- `POST /api/providerstate` — Update provider state (rate limits, fallback, etc).

### Health
- `GET /api/health` — Health check for API and database connection.

## Configuration Files
- **SQL Scripts**: All setup scripts are in `sql/` directory
- **DB Setup**: `start_and_setup_db.bat` — Automates database setup
- **App Settings**: 
   - `src/ForexStockBot.Api/appsettings.json` — Non-secret defaults and production CORS origin
  - `src/ForexStockBot.Api/appsettings.Development.json` — Development settings

## Project Structure
```
server/
├── src/
│   ├── ForexStockBot.Api/       # Main Web API project
│   │   ├── Controllers/          # API endpoints
│   │   ├── Services/             # Business logic
│   │   ├── Repositories/         # Data access
│   │   ├── Models/               # Domain models
│   │   ├── DTOs/                 # Data transfer objects
│   │   ├── Domain/               # Domain logic
│   │   ├── appsettings.json      # Configuration
│   │   └── Program.cs            # Startup
│   └── ForexStockBot/            # Original console app (shared logic)
├── sql/                          # Database scripts
├── start_and_setup_db.bat        # Database setup automation
├── test.bat / test.sh            # Test scripts
└── README-BACKEND.md             # This file
```

## CORS Configuration

Development CORS allows `http://localhost:4200` and `http://127.0.0.1:4200`. Production allows the current Static Web App origin `https://jolly-mud-08e2ea91e.5.azurestaticapps.net`; configure additional deployed origins through `Cors__AllowedOrigins__0` in App Service settings.

## Azure App Service Secrets

The API GitHub Actions workflow deploys code only; it deliberately does not inject provider or database secrets. Configure these as runtime App Service settings instead; ASP.NET Core maps double underscores to configuration separators automatically:

- `TwelveData__ApiKey`
- `Finnhub__ApiKey`
- `AlphaVantage__ApiKey`
- `ConnectionStrings__DefaultConnection` (optional; the API currently falls back to in-memory storage if SQL is unavailable at startup)

For learning/testing, settings can be entered under the App Service's **Settings > Environment variables > App settings**. For a durable setup, store each value as an Azure Key Vault secret, enable the App Service system-assigned managed identity, grant it the **Key Vault Secrets User** role on the vault, then set the App Service setting value to a Key Vault reference such as `@Microsoft.KeyVault(SecretUri=https://<vault-name>.vault.azure.net/secrets/TwelveDataApiKey/)`. Use matching secret names for the other providers. App Service resolves these references at runtime; the Angular Static Web App and its deployment artifact must never contain provider keys.

Do not pass provider keys through GitHub Actions unless a pipeline specifically needs to create or update App Service configuration. This repo has no such workflow, and a code deployment does not require the provider values to be copied into source. Rotate the provider keys previously committed to this repository because deleting them from the current file does not remove them from Git history.

The shared `server/ForexStockBot` project referenced by the API is absent from this checkout, so verify its provider configuration binding after restoring that project before relying on live market-data providers.

### GitHub Actions Deployment

The repository's production branch is `main` (there is no `master` branch). Static Web Apps deploys `main` and creates/closes preview environments for pull requests targeting `main`. The App Service workflow runs restore/tests on pushes and pull requests but deploys API code only after a successful push to `main`; this avoids pushing unreviewed PR code into the single production App Service.

Configure these GitHub repository secrets for the App Service workflow's OIDC login:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`

Create a federated identity credential for `repo:monwabisidinganedev-png/ForexStockApi:environment:production` with audience `api://AzureADTokenExchange`, and grant that identity the least-privilege role needed to deploy to the `ForexStockApi` resource. No Azure client secret or provider API key is needed by the workflow.

The Static Web Apps deployment token is a separate GitHub repository secret managed by the SWA GitHub integration: `AZURE_STATIC_WEB_APPS_API_TOKEN_JOLLY_MUD_08E2EA91E`. The workflow references it but does not print it. PR previews intentionally use `/api` on the preview origin instead of calling the production API. Provider keys and database credentials remain App Service runtime settings/Key Vault references; code deployments do not overwrite or expose them.

## Extending
- To add new endpoints, follow the existing layered architecture pattern
- All controllers inherit from `ControllerBase`
- Services implement repository pattern for data access
- Models are mapped to DTOs for API responses

## Resetting Environment
- To reset the database, rerun the SQL scripts or use `start_and_setup_db.bat`
- All configuration and setup files are tracked in the repo for easy onboarding

## Contributing
- See the code comments for guidance
- New endpoints should follow the layered architecture documented here

---
For questions or issues, contact the development team.
