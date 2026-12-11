# ForexStockApi - Full Stack Application

A modern full-stack application for forex and stock market data analysis with ML predictions and trading advice.

## Project Structure

```
ForexStockApi/
├── server/                     # ASP.NET Core 10 Backend API
│   ├── src/
│   │   ├── ForexStockBot.Api/  # Main Web API
│   │   └── ForexStockBot/      # Shared logic & console app
│   ├── sql/                    # Database setup scripts
│   ├── start_and_setup_db.bat  # DB automation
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
    └── README.md               # Frontend documentation
```

## Quick Start

### Prerequisites
- **Backend**: .NET 10 SDK, SQL Server (optional; in-memory fallback is available)
- **Frontend**: Node.js 18+, npm

### Backend Setup

```bash
cd server

# Setup database (Windows)
.\start_and_setup_db.bat

# Or manually run SQL scripts in sql/ directory

# Build and run
dotnet build src/ForexStockBot.Api/ForexStockBot.Api.csproj
dotnet run --project src/ForexStockBot.Api/ForexStockBot.Api.csproj
```

API will be available at `http://localhost:5000`
Swagger UI: `http://localhost:5000/swagger`

### Frontend Setup

```bash
cd web
npm install
ng serve
```

Application will be available at `http://localhost:4200`

## Features

### Backend API
- ✅ **Provider Management** - Multiple market data providers with fallback
- ✅ **Price Series** - Store and query OHLCV data
- ✅ **ML Predictions** - ML-based buy/sell/hold predictions
- ✅ **Trading Advice** - Automated advice generation
- ✅ **Provider State** - Rate limiting and health monitoring
- ✅ **Diagnostics** - System health checks
- ✅ **Mock Mode** - Testing without live data

### Frontend Dashboard
- 📊 **Providers Panel** - View available providers
- 💰 **Price Series Panel** - Query and add price data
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
POST   /api/priceseries                       # Add new price data
```

### Predictions & Advice
```
GET    /api/predictionresult/{symbol}         # Get predictions
POST   /api/predictionresult                  # Run prediction
GET    /api/advice/{symbol}                   # Get advice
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

Angular Development mode always uses `/api` through the local proxy. Production uses the URL in `runtime-config.json`; `/api` there is suitable only when the production frontend and API share an origin or a reverse proxy routes that path.

Configure these App Service application settings for production:

- `ASPNETCORE_ENVIRONMENT=Production`
- `ConnectionStrings__DefaultConnection` with the Azure SQL connection string; store it as a secret or Key Vault reference, not in source control.
- `Cors__AllowedOrigins__0` with `https://jolly-mud-08e2ea91e.5.azurestaticapps.net` (origin only, no path).
- Provider credentials, when required, as `TwelveData__ApiKey`, `Finnhub__ApiKey`, and `AlphaVantage__ApiKey` application settings.

The API uses the in-memory database in Development and also falls back to it in deployed environments when the SQL connection string is absent or the configured SQL server cannot be reached at startup. In-memory data is temporary and is lost on restart or scale-out. Configure the exact frontend origin in `Cors__AllowedOrigins__0` for cross-origin browser requests; without it, same-origin API requests still work but cross-origin requests are denied. Its `/api/health` endpoint returns HTTP 503 when the selected database cannot connect. The Angular build copies `staticwebapp.config.json` to the Static Web Apps artifact root for SPA route fallback.

The API currently has no authentication or authorization for write endpoints. CORS does not protect an API from direct clients; add an authentication design before exposing state-changing endpoints to untrusted users. Provider API keys that were previously committed must be rotated because removing them from the current settings file does not erase them from Git history.

## Development Workflow

1. **Start Backend**:
   ```bash
   cd server
   dotnet run --project src/ForexStockBot.Api/ForexStockBot.Api.csproj
   ```

2. **Start Frontend** (in another terminal):
   ```bash
   cd web
   npm install  # First time only
   ng serve
   ```

3. **Access Application**:
   - Frontend: `http://localhost:4200`
   - Backend API: `http://localhost:5000/api`
   - Swagger: `http://localhost:5000/swagger`

## Building for Production

### Backend
```bash
cd server
dotnet build -c Release
dotnet publish -c Release -o out
```

### Frontend
```bash
cd web
ng build --configuration production
```

Production frontend build will be in `web/dist/`

## Project Stack

- **Backend**: ASP.NET Core 10, Entity Framework Core 10, Microsoft ML.NET
- **Frontend**: Angular 17, TypeScript, RxJS
- **Database**: SQL Server
- **API**: RESTful with Swagger/OpenAPI documentation

## Documentation

- Backend Details: See `server/README-BACKEND.md`
- Frontend Details: See `web/README.md`
- Original Backend README: See `README.md`

## Troubleshooting

### Frontend can't connect to API
- Ensure backend is running on `http://localhost:5000`
- Check CORS configuration in `server/src/ForexStockBot.Api/Program.cs`
- Verify API service URL in `web/src/app/services/api.service.ts`

### Database connection fails
- Verify SQL Server is running
- Check the `ConnectionStrings__DefaultConnection` environment or App Service setting
- Run `start_and_setup_db.bat` to initialize database

### Angular build errors
- Clear node_modules: `cd web && rm -rf node_modules && npm install`
- Clear Angular cache: `ng cache clean`

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Create a pull request

## License

MIT

## Support

For issues or questions, please open an issue in the repository.
