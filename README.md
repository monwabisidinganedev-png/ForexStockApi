# ForexStockBot API

## Overview
This project is a layered ASP.NET Core Web API that exposes endpoints for market data, predictions, advice, diagnostics, provider state, and health checks. It is a web-based evolution of the original ForexStockBot console app, with full support for ML, provider fallback, and database tracking.

## Getting Started

### Prerequisites
- .NET 10 SDK
- SQL Server (local or remote)
- (Optional) Docker for containerized DB

### Setup
1. Clone the repository.
2. Configure `ConnectionStrings__DefaultConnection` as an environment variable if you want persistent SQL storage; otherwise, the API uses its in-memory database.
3. Keep connection strings and provider API keys out of tracked settings files.
4. (Optional, Windows/local SQL Server) Run `server\src\ForexStockBot.Api\scripts\start_and_setup_db.bat` to apply the local SQL schema. The API can also run with its in-memory fallback.
5. Build and run the API:
   ```sh
   dotnet build src/ForexStockBot.Api/ForexStockBot.Api.csproj
   dotnet run --project src/ForexStockBot.Api/ForexStockBot.Api.csproj
   ```
6. Access Swagger UI at `http://localhost:5137/swagger` when using the repository's `http` launch profile.

### Testing
- From the repository root, run `dotnet tool restore` and then `dotnet tool run dotnet-cake -- build.cake --target=Verify --configuration=Release` to run the Cake verification for backend tests and the Angular production build.
- Select the workspace **REA** agent in VS Code Chat to trace existing UI-to-API workflows; usage prompts and known flow gaps are listed in [ROOT_README.md](ROOT_README.md#rea-reverse-engineer-and-try-existing-flows).
- Build the frontend with `Set-Location web; npm ci; npm run build`. There are currently no frontend `*.spec.ts` tests.
- For a live smoke test, start the API with `dotnet run --project server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --urls http://localhost:5137`, then run `npm start` from `web` and open `http://localhost:4200`.
- For detailed commands, expected responses, and evidence to retain, see [ROOT_README.md](ROOT_README.md#test-and-verify-changes).

Cake's `Verify` target runs backend tests and the Angular production build; it does not deploy. The GitHub Actions workflows perform the API and Static Web Apps deployments.

## Endpoints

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

## SQL and Environment Files
- SQL setup scripts: `server/src/ForexStockBot.Api/sql/`.
- Windows DB setup helper: `server/src/ForexStockBot.Api/scripts/start_and_setup_db.bat`.
- App settings: `server/src/ForexStockBot.Api/appsettings.json` and `appsettings.Development.json`.

## Project Structure
- `src/ForexStockBot.Api/` — Web API project (controllers, services, repositories, models, DTOs)
- `tests/ForexStockBot.Api.Tests/` — API and service tests
- `src/ForexStockBot.Api/sql/` — SQL setup scripts
- `src/ForexStockBot.Api/scripts/` — Local SQL setup helper

## Extending/Resetting Environment
- To reset the local DB, review and rerun the SQL scripts or use the Windows batch helper.
- Non-secret defaults are tracked; deployment credentials and runtime secrets must be configured outside source control.

## Contributing
- See this README and the code comments for guidance.
- New endpoints should follow the layered architecture and be documented here.

---
For any questions, see the code comments or contact the original authors.
