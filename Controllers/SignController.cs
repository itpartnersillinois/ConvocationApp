using Microsoft.AspNetCore.Mvc;

namespace ConvocationApp.Controllers {
    public class SignController : Controller {
        public IActionResult Index() {
            return View();
        }
    }
}
