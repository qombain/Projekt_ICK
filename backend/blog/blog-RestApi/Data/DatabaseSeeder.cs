using System.Collections.Generic;
using System.Linq;

public static class DatabaseSeeder
{
    public static void Seed(MyBlogContext db)
    {
        // Jeśli baza ma już użytkowników, nie dodawaj niczego ponownie
        if (db.Users.Any()) return;
         
        var admin = new User { Login = "admin", Password = "admin", Role = 0 };
        var test1 = new User { Login = "test1", Password = "test1", Role = 1 };
        var test2 = new User { Login = "test2", Password = "test2", Role = 1 };

        db.Users.AddRange(admin, test1, test2);

        var tagNet = new Tag { Name = ".NET" };
        var tagSql = new Tag { Name = "SQLite" };
        var tagApi = new Tag { Name = "WebAPI" };

        db.Tags.AddRange(tagNet, tagSql, tagApi);

        var post1 = new Post
        {
            Title = "Wstęp do SQLite",
            Content = "SQLite to lekka baza danych...",
            Author = admin,
            Tags = new List<Tag> { tagNet, tagSql }
        };
        var post2 = new Post
        {
            Title = "Entity Framework Core",
            Content = "EF Core ułatwia życie programisty...",
            Author = admin,
            Tags = new List<Tag> { tagNet }
        };
        var post3 = new Post
        {
            Title = "Budowanie REST API",
            Content = "Jak stworzyć szybkie API w .NET...",
            Author = admin,
            Tags = new List<Tag> { tagNet, tagApi }
        };

        db.Posts.AddRange(post1, post2, post3);

        db.Comments.AddRange(
            new Comment { Content = "Super wpis!", Author = test1, Post = post1 },
            new Comment { Content = "Dzięki za pomoc.", Author = test2, Post = post1 },
            new Comment { Content = "Czekam na więcej o API.", Author = test1, Post = post3 }
        );

        db.Likes.AddRange(
            new Like { User = test1, Post = post1 },
            new Like { User = test2, Post = post1 },
            new Like { User = test1, Post = post2 }
        );

        db.SaveChanges();
    }
}