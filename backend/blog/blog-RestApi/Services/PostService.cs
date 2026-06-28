using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using blog_RestApi.DTOs;

namespace blog_RestApi.Services
{
    public class PostService
    {
        private readonly MyBlogContext _db;

        public PostService(MyBlogContext db)
        {
            _db = db;
        }

        // 1. Zwraca filtrowane i sortowane posty ze skróconą treścią
        public IEnumerable<PostSummaryDto> GetFilteredPosts(PostQueryDto query)
        {
            var postsQuery = _db.Posts
                .Include(p => p.Author)
                .Include(p => p.Tags)
                .AsQueryable();

            // 1.1. Filtr: Wyszukiwanie frazy w tytule lub treści
            if (!string.IsNullOrWhiteSpace(query.SearchPhrase))
            {
                var phrase = query.SearchPhrase.ToLower();
                postsQuery = postsQuery.Where(p =>
                    p.Title.ToLower().Contains(phrase) ||
                    p.Content.ToLower().Contains(phrase));
            }

            // 1.2. Filtr: Po autorze
            if (!string.IsNullOrWhiteSpace(query.AuthorLogin))
            {
                postsQuery = postsQuery.Where(p => p.Author.Login.ToLower() == query.AuthorLogin.ToLower());
            }

            // 1.3. Filtr: Po wielu tagach (post musi zawierać WSZYSTKIE podane tagi)
            if (query.Tags != null && query.Tags.Any())
            {
                foreach (var tag in query.Tags)
                {
                    postsQuery = postsQuery.Where(p => p.Tags.Any(t => t.Name.ToLower() == tag.ToLower()));
                }
            }

            // 1.4. Sortowanie po dacie utworzenia
            if (query.SortDirection.ToLower() == "asc")
            {
                postsQuery = postsQuery.OrderBy(p => p.CreatedAt);
            }
            else // domyślnie malejąco (najnowsze na górze)
            {
                postsQuery = postsQuery.OrderByDescending(p => p.CreatedAt);
            }

            return postsQuery.Select(p => new PostSummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                CoverImageUrl = p.CoverImageUrl,
                ContentSnippet = p.Content.Length > 150 ? p.Content.Substring(0, 150) + "..." : p.Content,
                AuthorLogin = p.Author.Login,
                Tags = p.Tags.Select(t => t.Name).ToList()
            }).ToList();
        }

        // 2. Zwraca jeden post w całości
        public PostDetailDto? GetPostById(int id)
        {
            var post = _db.Posts
                .Include(p => p.Author)
                .Include(p => p.Tags)
                .FirstOrDefault(p => p.Id == id);

            if (post == null) return null;

            return new PostDetailDto
            {
                Id = post.Id,
                Title = post.Title,
                Content = post.Content,
                CoverImageUrl = post.CoverImageUrl,
                AuthorLogin = post.Author.Login,
                CreatedAt = post.CreatedAt,
                Tags = post.Tags.Select(t => t.Name).ToList()
            };
        }

        // 3. Dodawanie posta wraz z tagami
        public PostDetailDto CreatePost(CreatePostDto dto, int authorId)
        {
            var postTags = new List<Tag>();

            foreach (var tagName in dto.Tags)
            {
                var existingTag = _db.Tags.FirstOrDefault(t => t.Name.ToLower() == tagName.ToLower());

                if (existingTag != null)
                {
                    postTags.Add(existingTag);
                }
                else
                {
                    var newTag = new Tag { Name = tagName };
                    _db.Tags.Add(newTag);
                    postTags.Add(newTag);
                }
            }

            var newPost = new Post
            {
                Title = dto.Title,
                Content = dto.Content,
                CoverImageUrl = dto.CoverImageUrl,
                AuthorId = authorId,
                Tags = postTags
            };

            _db.Posts.Add(newPost);
            _db.SaveChanges();

            return GetPostById(newPost.Id)!;
        }

        // 4. Pobieranie komentarzy dla danego posta
        public IEnumerable<CommentDto> GetCommentsForPost(int postId)
        {
            return _db.Comments
                .Include(c => c.Author)
                .Where(c => c.PostId == postId)
                .Select(c => new CommentDto
                {
                    Id = c.Id,
                    Content = c.Content,
                    AuthorLogin = c.Author.Login,
                    CreatedAt = c.CreatedAt
                }).ToList();
        }

        // 5. Dodawanie komentarza do posta
        public CommentDto? AddComment(int postId, CreateCommentDto dto, int authorId)
        {
            var postExists = _db.Posts.Any(p => p.Id == postId);
            if (!postExists) return null;

            var comment = new Comment
            {
                Content = dto.Content,
                PostId = postId,
                AuthorId = authorId
            };

            _db.Comments.Add(comment);
            _db.SaveChanges();

            var author = _db.Users.Find(authorId);

            return new CommentDto
            {
                Id = comment.Id,
                Content = comment.Content,
                AuthorLogin = author!.Login,
                CreatedAt = comment.CreatedAt
            };
        }

        // 6. Usuwanie posta (Dla Admina)
        public bool DeletePost(int postId)
        {
            var post = _db.Posts.Find(postId);
            if (post == null) return false;

            _db.Posts.Remove(post);
            _db.SaveChanges();
            return true;
        }

        // 7. Usuwanie komentarza (Dla Admina)
        public bool DeleteComment(int commentId)
        {
            var comment = _db.Comments.Find(commentId);
            if (comment == null) return false;

            _db.Comments.Remove(comment);
            _db.SaveChanges();
            return true;
        }

        // 8. Edycja posta (Tylko dla autora)
        public (bool IsFound, bool IsAuthorized, PostDetailDto? UpdatedPost) UpdatePost(int postId, CreatePostDto dto, int userId)
        {
            var post = _db.Posts.Include(p => p.Tags).FirstOrDefault(p => p.Id == postId);

            if (post == null) return (false, false, null);
            if (post.AuthorId != userId) return (true, false, null);

            post.Title = dto.Title;
            post.Content = dto.Content;
            post.CoverImageUrl = dto.CoverImageUrl;
            post.EditedAt = DateTime.Now;

            post.Tags.Clear();
            foreach (var tagName in dto.Tags)
            {
                var existingTag = _db.Tags.FirstOrDefault(t => t.Name.ToLower() == tagName.ToLower());
                if (existingTag != null)
                {
                    post.Tags.Add(existingTag);
                }
                else
                {
                    var newTag = new Tag { Name = tagName };
                    _db.Tags.Add(newTag);
                    post.Tags.Add(newTag);
                }
            }

            _db.SaveChanges();

            return (true, true, GetPostById(post.Id));
        }

        // 9. Dodawanie / usuwanie polubienia posta (Toggle Like)
        public bool? ToggleLike(int postId, int userId)
        {
            var postExists = _db.Posts.Any(p => p.Id == postId);
            if (!postExists) return null;

            var existingLike = _db.Likes.FirstOrDefault(l => l.PostId == postId && l.UserId == userId);

            if (existingLike != null)
            {
                _db.Likes.Remove(existingLike);
                _db.SaveChanges();
                return false; // Usunięto polubienie
            }
            else
            {
                _db.Likes.Add(new Like { PostId = postId, UserId = userId });
                _db.SaveChanges();
                return true; // Dodano polubienie
            }
        }

        // 10. Pobieranie wszystkich unikalnych tagów istniejących w bazie danych
        public IEnumerable<string> GetAllTags()
        {
            return _db.Tags.Select(t => t.Name).ToList();
        }

        // 11. Pobieranie wszystkich autorów (użytkowników) z bazy danych
        public IEnumerable<UserDto> GetAllAuthors()
        {
            return _db.Users.Select(u => new UserDto
            {
                Id = u.Id,
                Login = u.Login,
                Role = u.Role
            }).ToList();
        }
    }
}