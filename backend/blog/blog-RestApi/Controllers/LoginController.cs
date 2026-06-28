using Microsoft.AspNetCore.Mvc;
using blog_RestApi.DTOs;
using blog_RestApi.Services;

namespace blog_RestApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LoginController : ControllerBase
    {
        private readonly LoginService _loginService;

        public LoginController(LoginService loginService)
        {
            _loginService = loginService;
        }

        /// <summary>Służy do logowania, zwraca token JWT</summary>
        [HttpPost]
        public IActionResult Login([FromBody] UserLoginDto loginDto)
        {
            var token = _loginService.AuthenticateAndGenerateToken(loginDto);

            if (token == null)
            {
                return Unauthorized(new { message = "Nieprawidłowy login lub hasło." });
            }

            // Zwraca status HTTP 200 z polem 'token'
            return Ok(new { token = token });
        }

        /// <summary>Służy do rejestracji nowego użytkownika</summary>
        [HttpPost("register")]
        public IActionResult Register([FromBody] UserRegisterDto registerDto)
        {
            var success = _loginService.Register(registerDto);

            if (!success)
            {
                return BadRequest(new { message = "Użytkownik o podanym loginie już istnieje." });
            }

            return Ok(new { message = "Konto zostało pomyślnie utworzone. Możesz się zalogować." });
        }
    }
}