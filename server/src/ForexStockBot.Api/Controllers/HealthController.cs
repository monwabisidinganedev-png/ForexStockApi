using Microsoft.AspNetCore.Mvc;
using ForexStockBot.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ForexStockBot.Api.Controllers
{
    /// <summary>
    /// Health check endpoint for services like database connection.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        private readonly ForexStockDbContext _database;

        public HealthController(ForexStockDbContext database)
        {
            _database = database;
        }

        /// <summary>
        /// Checks the health of the API and its dependencies.
        /// </summary>
        /// <returns>Health status.</returns>
        [HttpGet]
        public IActionResult GetHealth()
        {
            bool dbHealthy = false;
            try
            {
                dbHealthy = _database.Database.CanConnect();
            }
            catch
            {
                dbHealthy = false;
            }

            var status = new { ApiHealthy = true, DatabaseHealthy = dbHealthy };
            return dbHealthy
                ? Ok(status)
                : StatusCode(StatusCodes.Status503ServiceUnavailable, status);
        }
    }
}
