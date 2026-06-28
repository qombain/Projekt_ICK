using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using blog_RestApi.DTOs;

namespace blog_RestApi.Services
{
    public class LoginService
    {
        private readonly MyBlogContext _db;
        private readonly IConfiguration _config;

        // Wstrzykujemy kontekst bazy danych oraz konfigurację (do pobrania klucza JWT)
        public LoginService(MyBlogContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        // Metoda logująca - teraz zwraca wygenerowany token jako string
        public string? AuthenticateAndGenerateToken(UserLoginDto loginDto)
        {
            var user = _db.Users.FirstOrDefault(u => u.Login == loginDto.Login);

            if (user == null || user.Password != loginDto.Password)
            {
                return null; // Nieprawidłowe dane
            }

            // Generowanie Tokena JWT
            var jwtKey = _config["Jwt:Key"] ?? "BardzoTajnyKluczKtoryMaMinimum16ZnakowZebyZadzialalo123!";
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            // W tokenie zaszywamy ID użytkownika (NameIdentifier), Login oraz Rolę
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Login),
                new Claim(ClaimTypes.Role, user.Role == 0 ? "Admin" : "User")
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"] ?? "MyBlogApi",
                audience: _config["Jwt:Audience"] ?? "MyBlogUsers",
                claims: claims,
                expires: DateTime.Now.AddHours(2), // Token ważny 2 godziny
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // Metoda rejestrująca nowego użytkownika
        public bool Register(UserRegisterDto registerDto)
        {
            // Sprawdzamy czy użytkownik już istnieje
            if (_db.Users.Any(u => u.Login.ToLower() == registerDto.Login.ToLower()))
            {
                return false;
            }

            var newUser = new User // Zakładam, że Twoja encja nazywa się User
            {
                Login = registerDto.Login,
                Password = registerDto.Password, // Uwaga: w rozwiązaniach produkcyjnych należy hashować hasło (np. BCrypt)!
                Role = 1 // 1 - domyślnie przypisujemy rolę zwykłego użytkownika
            };

            _db.Users.Add(newUser);
            _db.SaveChanges();

            return true;
        }
    }
}