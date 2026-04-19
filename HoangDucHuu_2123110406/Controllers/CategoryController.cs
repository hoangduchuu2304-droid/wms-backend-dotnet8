using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Supervisor,Admin")]
public class CategoryController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public ActionResult<IEnumerable<string>> Get()
    {
        return Ok(new[] { "Category module is currently not used in the WMS schema." });
    }
}
