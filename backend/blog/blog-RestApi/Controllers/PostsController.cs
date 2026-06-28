using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using blog_RestApi.DTOs;
using blog_RestApi.Services;

namespace blog_RestApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostsController : ControllerBase
    {
        private readonly PostService _postService;

        public PostsController(PostService postService)
        {
            _postService = postService;
        }

        /// <summary>Pobiera listę postów ze skróconą treścią, z opcją zaawansowanego filtrowania i sortowania.</summary>
        [HttpGet]
        public IActionResult GetPosts([FromQuery] PostQueryDto query)
        {
            var posts = _postService.GetFilteredPosts(query);
            return Ok(posts);
        }

        /// <summary>Pobiera listę wszystkich dostępnych tagów w systemie.</summary>
        [HttpGet("tags")]
        public IActionResult GetAllTags()
        {
            var tags = _postService.GetAllTags();
            return Ok(tags);
        }

        /// <summary>Pobiera listę wszystkich autorów (użytkowników) w systemie.</summary>
        [HttpGet("authors")]
        public IActionResult GetAllAuthors()
        {
            var authors = _postService.GetAllAuthors();
            return Ok(authors);
        }

        /// <summary>Pobiera pełne szczegóły konkretnego posta o podanym ID.</summary>
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var post = _postService.GetPostById(id);
            if (post == null) return NotFound(new { message = "Nie znaleziono posta." });

            return Ok(post);
        }

        /// <summary>Tworzy nowy post. Wymaga podania tokena JWT.</summary>
        [Authorize]
        [HttpPost]
        public IActionResult Create([FromBody] CreatePostDto dto)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out int authorId))
            {
                return Unauthorized();
            }

            var createdPost = _postService.CreatePost(dto, authorId);
            return CreatedAtAction(nameof(GetById), new { id = createdPost.Id }, createdPost);
        }

        /// <summary>Uploads a cover image for a post. Requires JWT.</summary>
        [Authorize]
        [HttpPost("upload")]
        public async Task<IActionResult> UploadCoverImage([FromForm(Name = "file")] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "No file uploaded." });

            var uploadsFolderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "posts");
            if (!Directory.Exists(uploadsFolderPath))
            {
                Directory.CreateDirectory(uploadsFolderPath);
            }

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(uploadsFolderPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var fileUrl = $"/uploads/posts/{fileName}";

            return Ok(new { url = fileUrl });
        }

        /// <summary>Pobiera wszystkie komentarze dodane pod postem o podanym ID.</summary>
        [HttpGet("{id}/comments")]
        public IActionResult GetComments(int id)
        {
            var comments = _postService.GetCommentsForPost(id);
            return Ok(comments);
        }

        /// <summary>Dodaje nowy komentarz pod wybranym postem. Wymaga podania tokena JWT.</summary>
        [Authorize]
        [HttpPost("{id}/comments")]
        public IActionResult AddComment(int id, [FromBody] CreateCommentDto dto)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out int authorId))
            {
                return Unauthorized();
            }

            var comment = _postService.AddComment(id, dto, authorId);
            if (comment == null) return NotFound(new { message = "Post o podanym ID nie istnieje." });

            return Ok(comment);
        }

        /// <summary>Edytuje istniejący post. Wymaga JWT. Tylko autor może edytować swój wpis.</summary>
        [Authorize]
        [HttpPut("{id}")]
        public IActionResult UpdatePost(int id, [FromBody] CreatePostDto dto)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out int userId)) return Unauthorized();

            var result = _postService.UpdatePost(id, dto, userId);

            if (!result.IsFound)
                return NotFound(new { message = "Nie znaleziono posta." });

            if (!result.IsAuthorized)
                return StatusCode(403, new { message = "Brak uprawnień. Tylko autor może edytować ten post." });

            return Ok(result.UpdatedPost);
        }

        /// <summary>Usuwa post o podanym ID. Wymaga roli Admin.</summary>
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeletePost(int id)
        {
            var success = _postService.DeletePost(id);
            if (!success) return NotFound(new { message = "Nie znaleziono posta." });

            return NoContent();
        }

        /// <summary>Usuwa komentarz o podanym ID. Wymaga roli Admin.</summary>
        [Authorize(Roles = "Admin")]
        [HttpDelete("comments/{commentId}")]
        public IActionResult DeleteComment(int commentId)
        {
            var success = _postService.DeleteComment(commentId);
            if (!success) return NotFound(new { message = "Nie znaleziono komentarza." });

            return NoContent();
        }

        /// <summary>Dodaje lub usuwa polubienie posta (Toggle Like). Wymaga JWT.</summary>
        [Authorize]
        [HttpPost("{id}/like")]
        public IActionResult ToggleLike(int id)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out int userId)) return Unauthorized();

            var result = _postService.ToggleLike(id, userId);

            if (result == null)
                return NotFound(new { message = "Nie znaleziono posta." });

            if (result == true)
                return Ok(new { message = "Dodano polubienie." });
            else
                return Ok(new { message = "Usunięto polubienie." });
        }
    }
}