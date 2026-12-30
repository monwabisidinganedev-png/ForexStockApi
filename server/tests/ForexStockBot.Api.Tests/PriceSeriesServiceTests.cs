using ForexStockBot.Api.Models;
using ForexStockBot.Api.Repositories;
using ForexStockBot.Api.Services;
using Xunit;

namespace ForexStockBot.Api.Tests;

public class PriceSeriesServiceTests
{
    [Fact]
    public async Task GetBySymbolAsync_MapsRepositoryResultsToDtosWithoutWriting()
    {
        var timestamp = new DateTime(2026, 12, 30, 10, 0, 0, DateTimeKind.Utc);
        var repository = new StubPriceSeriesRepository(
        [
            new PriceSeries
            {
                Id = 42,
                SymbolId = 7,
                Symbol = "EURUSD",
                Type = "Forex",
                Timestamp = timestamp,
                Open = 1.1,
                High = 1.2,
                Low = 1.0,
                Close = 1.15,
                Volume = 1234
            }
        ]);
        var service = new PriceSeriesService(repository);

        var results = (await service.GetBySymbolAsync("EURUSD")).ToArray();

        var result = Assert.Single(results);
        Assert.Equal(42, result.Id);
        Assert.Equal("EURUSD", result.Symbol);
        Assert.Equal("Forex", result.Type);
        Assert.Equal(timestamp, result.Timestamp);
        Assert.Equal(1.1, result.Open);
        Assert.Equal(1.2, result.High);
        Assert.Equal(1.0, result.Low);
        Assert.Equal(1.15, result.Close);
        Assert.Equal(1234, result.Volume);
        Assert.Equal("EURUSD", repository.RequestedSymbol);
        Assert.Equal(1, repository.ReadCount);
    }

    [Fact]
    public async Task GetBySymbolAsync_ReturnsEmptyResultsWhenRepositoryHasNoMatches()
    {
        var repository = new StubPriceSeriesRepository([]);
        var service = new PriceSeriesService(repository);

        var results = await service.GetBySymbolAsync("UNKNOWN");

        Assert.Empty(results);
        Assert.Equal("UNKNOWN", repository.RequestedSymbol);
        Assert.Equal(1, repository.ReadCount);
    }

    private sealed class StubPriceSeriesRepository(
        IEnumerable<PriceSeries> results) : IPriceSeriesRepository
    {
        public string? RequestedSymbol { get; private set; }
        public int ReadCount { get; private set; }

        public Task<IEnumerable<PriceSeries>> GetBySymbolAsync(string symbol)
        {
            RequestedSymbol = symbol;
            ReadCount++;
            return Task.FromResult(results);
        }
    }
}
