namespace blog_RestApi.DTOs
{
    public class UserDto
    {
        public int Id { get; set; }
        public string Login { get; set; } = string.Empty;

        // 0 - admin, 1 - zwykły użytkownik
        public int Role { get; set; }
    }
}