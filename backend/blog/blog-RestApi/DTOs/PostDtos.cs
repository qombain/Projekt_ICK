using System;
using System.Collections.Generic;

namespace blog_RestApi.DTOs
{
    // Klasa do zwracania wyników podzielonych na strony
    public class PaginatedResultDto<T>
    {
        public List<T> Items { get; set; }
        public int TotalPages { get; set; }
        public int CurrentPage { get; set; }
        public int PageSize { get; set; }
        public int TotalItemsCount { get; set; }
    }
    
    public class CreatePostDto
    {
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? CoverImageUrl { get; set; }
        public List<string> Tags { get; set; } = new List<string>();
    }

    public class PostSummaryDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? CoverImageUrl { get; set; }
        public string ContentSnippet { get; set; } = string.Empty;
        public string AuthorLogin { get; set; } = string.Empty;
        public List<string> Tags { get; set; } = new List<string>();
    }

    public class PostDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? CoverImageUrl { get; set; }
        public string AuthorLogin { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<string> Tags { get; set; } = new List<string>();
    }

    public class CreateCommentDto
    {
        public string Content { get; set; } = string.Empty;
    }

    public class CommentDto
    {
        public int Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public string AuthorLogin { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class PostQueryDto
    {
        // Wyszukiwanie po słowie w tytule lub treści
        public string? SearchPhrase { get; set; }

        // Możliwość przekazania wielu tagów naraz (np. ?tags=.NET&tags=WebAPI)
        public List<string>? Tags { get; set; }

        // Filtrowanie po konkretnym autorze
        public string? AuthorLogin { get; set; }

        // Sortowanie po dacie utworzenia: "asc" (rosnąco) lub "desc" (malejąco - domyślnie)
        public string SortDirection { get; set; } = "desc";
        
        // Paginacja
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }
}