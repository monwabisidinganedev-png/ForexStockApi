# ForexStockApi - Full Stack Application

A modern full-stack application for forex and stock market data analysis with ML predictions and trading advice.

## Project Structure

```
ForexStockApi/
├── server/                     # ASP.NET Core 10 Backend API
│   ├── src/
│   │   └── ForexStockBot.Api/  # Main Web API, SQL scripts, and local DB helper
│   ├── tests/
│   │   └── ForexStockBot.Api.Tests/
│   ├── ForexStockApi.sln       # Backend solution
│   └── README-BACKEND.md       # Backend documentation
│
└── web/                        # Angular 17 Frontend
    ├── src/
    │   ├── app/
    │   │   ├── components/     # Feature components (6 panels)
    │   │   ├── services/       # API communication
    │   │   └── models/         # TypeScript DTOs
    │   ├── index.html
    │   └── styles.css
    ├── angular.json            # Angular configuration
    ├── package.json
    └── README-FRONTEND.md      # Frontend documentation
```

## Quick Start

### Prerequisites
- **Backend**: .NET 10 SDK, SQL Server (optional; in-memory fallback is available)
- **Frontend**: Node.js 20, npm (matches the GitHub Actions build)

### Backend Setup

```powershell
dotnet build server\src\ForexStockBot.Api\ForexStockBot.Api.csproj
dotnet run --project server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --urls http://localhost:5137
```

In Development the API uses the in-memory database, so SQL Server is not required for this local check.
API: `http://localhost:5137`
Swagger UI: `http://localhost:5137/swagger`

### Frontend Setup

```powershell
Set-Location web
npm ci
npm start
```

Application will be available at `http://localhost:4200`; `npm start` enables the proxy to the API on port `5137`.

## Features

### Backend API
- ✅ **Provider Management** - Multiple market data providers with fallback
- ✅ **Price Series** - Query stored OHLCV data
- ✅ **ML Predictions** - ML-based buy/sell/hold predictions
- ✅ **Trading Advice** - Automated advice generation
- ✅ **Provider State** - Rate limiting and health monitoring
- ✅ **Diagnostics** - System health checks
- ✅ **Mock Mode** - Testing without live data

### Frontend Dashboard
- 📊 **Providers Panel** - View available providers
- 💰 **Price Series Panel** - Search stored price data by symbol
- 🎯 **Predictions Panel** - Run predictions and view results
- 💡 **Advice Panel** - Display trading recommendations
- ⚙️ **Provider State Panel** - Manage provider configuration
- 🔍 **Diagnostics Panel** - Run system diagnostics
- 💚 **Health Monitoring** - Real-time API & DB health

## API Endpoints Reference

### Core Endpoints
```
GET    /api/providers                          # List all providers
GET    /api/health                             # API & DB health
POST   /api/mock/toggle?enabled=true|false    # Toggle mock mode
```

### Price Series
```
GET    /api/priceseries/{symbol}              # Get price data
```

### Predictions & Advice
```
GET    /api/predictionresult/{symbol}         # Get predictions
POST   /api/predictionresult                  # Run prediction
POST   /api/prediction                        # Run prediction (alternate controller route)
GET    /api/advice/{symbol}                   # Get advice
POST   /api/advice                            # Add advice result (not shown in generated API docs)
```

### Provider Management
```
GET    /api/providerstate                     # Get all states
GET    /api/providerstate/{provider}          # Get specific state
POST   /api/providerstate                     # Update state
```

### Diagnostics
```
GET    /api/diagnostics                       # Run diagnostics
```

## Database Configuration

Development uses the in-memory database. For deployed environments, provide `ConnectionStrings__DefaultConnection` through the hosting platform's secret configuration (for example, an App Service setting backed by Key Vault). Do not commit credentials to `appsettings.json`.

## CORS Configuration

The backend accepts `http://localhost:4200` and `http://127.0.0.1:4200` in Development. Production settings allow the configured Static Web App origin `https://jolly-mud-08e2ea91e.5.azurestaticapps.net`.

## Azure Deployment Readiness

The split-host setup uses Azure Static Web Apps at `https://jolly-mud-08e2ea91e.5.azurestaticapps.net` for Angular and Azure App Service at `https://forexstockapi-fee6c6etabgfagbn.westus3-01.azurewebsites.net` for the .NET 10 API. Azure SQL Database has not been configured; the API currently falls back to in-memory storage.

For a separate API host, set `web/src/assets/runtime-config.json` to the API's HTTPS origin, including `/api`, for example:

```json
{
   "apiBaseUrl": "https://forexstockapi-fee6c6etabgfagbn.westus3-01.azurewebsites.net/api"
}
```

Angular Development mode always uses `/api` through the local proxy to `http://localhost:5137`. Production uses the URL in `runtime-config.json` when `apiEnabled` is `true`. If the runtime configuration is missing, the frontend disables API-backed features rather than guessing an API host. Pull-request previews inject a non-production API URL from the GitHub Actions variable `PREVIEW_API_BASE_URL`; the workflow rejects missing values and the production API origin. The preview API must separately allow the Static Web App preview origin through its CORS configuration. A hosted preview cannot use `localhost`, which would refer to the reviewer's own machine.

Configure these App Service application settings for production:

- `ASPNETCORE_ENVIRONMENT=Production`
- `ConnectionStrings__DefaultConnection` with the Azure SQL connection string; store it as a secret or Key Vault reference, not in source control.
- `Cors__AllowedOrigins__0` with `https://jolly-mud-08e2ea91e.5.azurestaticapps.net` (origin only, no path).
- Provider credentials, when required, as `TwelveData__ApiKey`, `Finnhub__ApiKey`, and `AlphaVantage__ApiKey` application settings.

The API uses the in-memory database in Development and also falls back to it in deployed environments when the SQL connection string is absent or the configured SQL server cannot be reached at startup. In-memory data is temporary and is lost on restart or scale-out. Configure the exact frontend origin in `Cors__AllowedOrigins__0` for cross-origin browser requests; without it, same-origin API requests still work but cross-origin requests are denied. Its `/api/health` endpoint returns HTTP 503 when the selected database cannot connect. The Angular build copies `staticwebapp.config.json` to the Static Web Apps artifact root for SPA route fallback.

The API currently has no authentication or authorization for write endpoints. CORS does not protect an API from direct clients; add an authentication design before exposing state-changing endpoints to untrusted users. Provider API keys that were previously committed must be rotated because removing them from the current settings file does not erase them from Git history.

## Test and Verify Changes

Run these checks from the repository root in PowerShell. Use the .NET 10 SDK and Node.js 20/npm.

### Cake build automation

Cake is a repository-level developer tool; it is not a library referenced by the API or used by `Program.cs`. Restore the local tool once, then run the default verification target:

```powershell
dotnet tool restore
dotnet tool run dotnet-cake -- build.cake --target=Verify --configuration=Release
```

`Verify` runs the backend solution tests and performs `npm ci` plus the Angular production build. It must exit with code `0`. Run one part at a time when debugging:

```powershell
dotnet tool run dotnet-cake -- build.cake --target=Backend-Test --configuration=Release
dotnet tool run dotnet-cake -- build.cake --target=Frontend-Verify
```

The .NET GitHub Actions workflow runs the same Cake `Verify` target for pushes and pull requests to `main`.
Cake has no deployment target; the GitHub Actions workflows publish and deploy the API and frontend.

### Backend tests

```powershell
dotnet test server\ForexStockApi.sln
```

The solution includes the API test project. A passing run exits with code `0` and reports all tests passed. Current tests cover health, providers, diagnostics, and price-series service behavior. To save a test report:

```powershell
dotnet test server\ForexStockApi.sln --logger "trx;LogFileName=backend-tests.trx"
```

The TRX report is written under `server\tests\ForexStockBot.Api.Tests\TestResults`.

### Frontend build

```powershell
Set-Location web
npm ci
npm run build
```

`npm run build` must exit with code `0`; the Angular production build is emitted under `web\dist\forex-stock-frontend`. There are currently no frontend `*.spec.ts` files, so the build and manual browser checks below are the available frontend verification.

### API and UI smoke test

In one PowerShell terminal, start the API from the repository root:

```powershell
dotnet run --project server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --urls http://localhost:5137
```

In a second terminal:

```powershell
Set-Location web
npm start
```

Open `http://localhost:4200`. The development proxy forwards `/api` requests to port `5137`. Check that the dashboard loads, health is displayed, provider and diagnostics panels load, and actions show a result or a visible error. For direct API checks, run:

```powershell
Invoke-RestMethod http://localhost:5137/api/health
Invoke-RestMethod http://localhost:5137/api/providers
Invoke-RestMethod http://localhost:5137/api/diagnostics
Invoke-RestMethod -Method Post "http://localhost:5137/api/mock/toggle?enabled=true"
Invoke-RestMethod -Method Post "http://localhost:5137/api/mock/toggle?enabled=false"
```

Expect successful HTTP responses and JSON results. Health should report `ApiHealthy` and `DatabaseHealthy` as true when the development in-memory database is active. The mock toggle response should reflect the requested `MockEnabled` value.

### Evidence of success

- Backend test output shows passed tests and zero failures (or the TRX report records the same).
- The frontend production build completes successfully.
- Manual API calls return successful responses, and the dashboard displays responses from the local API.
- For a shareable record, save the test output/TRX report and capture a screenshot of the running dashboard. A successful build alone does not prove the browser-to-API flow works.

## REA: Reverse-Engineer and Try Existing Flows

REA is a workspace-scoped, read-only Copilot custom agent in `.github/agents/rea.agent.md`. It analyzes code and returns a trace in the VS Code chat; it is not an application dependency or an automated test runner.

To try it:

1. Open this repository in VS Code with Copilot Chat enabled and the Copilot harness selected.
2. Open **Chat: Open Customizations** from the Command Palette (`Ctrl+Shift+P`), then choose **Agents** and confirm the workspace agent **REA** is listed.
3. Start a Copilot Chat and select **REA** from the agent picker.
4. Ask it to trace one flow. For a first check, use: `Trace the Price Series search from the Angular panel to the API and database query. Cite the files and methods. Do not edit files.`
5. The response should appear in that chat with a source-backed flow and a gap finding. Then try: `Trace the MockProvider prediction through saved advice and give me a manual verification sequence. Do not edit files.`
6. Verify behavior separately with the local API/UI steps above. REA's static trace is not proof that a live request succeeded.

If REA does not appear in the agent picker, save the file and reload the VS Code window, then open the agent picker again. Suggested flows:

See the [VS Code custom agent documentation](https://code.visualstudio.com/docs/agent-customization/custom-agents) for details about workspace agent files.

| Flow to trace with REA | What can be tried now | Verification |
|---|---|---|
| Dashboard health, providers, diagnostics | Read-only UI/API flows | `GET /api/health`, `/api/providers`, `/api/diagnostics` |
| Prediction and generated advice | Run a prediction with `MockProvider`; the service stores both prediction and advice | `POST /api/predictionresult?symbol=EURUSD&provider=MockProvider`, then GET `/api/predictionresult/EURUSD` and `/api/advice/EURUSD` |
| Provider-state read/update | Read and update provider state | `GET /api/providerstate`, `POST /api/providerstate`, then GET again |
| Price-series search | Read-only path is present | `GET /api/priceseries/EURUSD`; the development database may return an empty list |
| Mock-mode effect on provider selection | The toggle endpoint can be called, but trace whether it changes behavior | The current provider factory does not consume the mock-mode service, so do not treat a successful toggle response alone as proof that provider behavior switched |

Example request to REA:

> Trace the Predictions panel from its UI action through the Angular API service, API controller, service, provider factory, repositories, and database. List the exact endpoints and files, explain what should be persisted, and identify any disconnected or unimplemented parts. Do not change files. Give me a manual verification sequence and distinguish code evidence from behavior actually tested.

This guide describes code paths inspected in the repository. It does not claim that REA was run; its output will be generated when you select REA and send one of the prompts above.

## Azure Readiness: Review Deployment Configuration

Azure Readiness is a separate, workspace-scoped, read-only Copilot custom agent in `.github/agents/azure-readiness.agent.md`. It compares repository evidence across API and frontend configuration, GitHub Actions, and documented hosting assumptions; it does not trace application requests or change/deploy anything.

Select **Azure Readiness** from the Copilot agent picker and ask, for example: `Assess Azure deployment readiness from the repository. Compare the frontend API URL and backend CORS, required App Service settings, workflow triggers/environments, and frontend artifact path. Give prioritized findings with file evidence; distinguish repository facts from assumptions and live configuration you cannot verify. Do not edit or deploy anything.`

Its findings describe checked-in configuration only. Repository inspection cannot establish whether GitHub secrets exist or are valid, OIDC trust is configured, App Service settings or Key Vault permissions are present, Azure SQL is provisioned/reachable, or a deployment succeeded. Those checks require authorized read-only access or sanitized configuration supplied separately; configuration changes and deployment remain separate, approval-gated work.

## Development Workflow

1. **Start Backend**:
   ```bash
   cd server
   dotnet run --project src/ForexStockBot.Api/ForexStockBot.Api.csproj
   ```

2. **Start Frontend** (in another terminal):
   ```bash
   cd web
   npm ci
   npm start
   ```
   `npm start` enables the development proxy to the API on port `5137`.

3. **Access Application**:
   - Frontend: `http://localhost:4200`
   - Backend API: `http://localhost:5137/api`
   - Swagger: `http://localhost:5137/swagger`

## Building for Production

### Backend
```powershell
dotnet build server\ForexStockApi.sln --configuration Release
dotnet publish server\src\ForexStockBot.Api\ForexStockBot.Api.csproj --configuration Release --output server\out
```

### Frontend
```powershell
Set-Location web
npm run build
```

Production frontend build will be in `web/dist/forex-stock-frontend/`

## Project Stack

- **Backend**: ASP.NET Core 10, Entity Framework Core 10, Microsoft ML.NET
- **Frontend**: Angular 17, TypeScript, RxJS
- **Database**: SQL Server
- **API**: RESTful with Swagger/OpenAPI documentation

## Documentation

- Backend Details: See `server/README-BACKEND.md`
- Frontend Details: See `web/README-FRONTEND.md`
- Repository quick start: See `README.md`

## Troubleshooting

### Frontend can't connect to API
- Ensure the API is running on `http://localhost:5137`.
- Check the development proxy in `web/proxy.conf.json` and API development CORS in `server/src/ForexStockBot.Api/appsettings.Development.json`.
- For production, check `web/src/assets/runtime-config.json` and the App Service setting `Cors__AllowedOrigins__0`.

### Database connection fails
- Verify SQL Server is running
- Check the `ConnectionStrings__DefaultConnection` environment or App Service setting
- Run `server\src\ForexStockBot.Api\scripts\start_and_setup_db.bat` to initialize a local SQL Server database.

### Angular build errors
From PowerShell:

```powershell
Set-Location web
Remove-Item -Recurse -Force node_modules
npm ci
npx ng cache clean
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Create a pull request

## License

MIT

## Support

For issues or questions, please open an issue in the repository.
