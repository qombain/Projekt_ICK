import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Comments from './Comments';
import api from '../utils/api';

const BlogPost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const postData = await api.getPost(id);
        setPost(postData);
        setIsLoading(false);
      } catch (err) {
        setError('Nie udało się załadować artykułu.');
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  // 1. Ekran ładowania (Szkielet dopasowany do wyglądu artykułu)
  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-6 min-h-screen pt-12">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-40 mb-10"></div> {/* Przycisk powrotu */}
          <div className="h-12 bg-gray-200 rounded w-3/4 mb-6"></div> {/* Tytuł */}
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-10"></div> {/* Autor i data */}
          <div className="h-96 bg-gray-200 rounded-2xl w-full mb-10"></div> {/* Obrazek */}
          <div className="space-y-4"> {/* Treść */}
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Obsługa błędów i braku danych
  if (error) return <div className="text-center p-12 text-red-500 font-medium text-lg">{error}</div>;
  if (!post) return <div className="text-center p-12 text-gray-500">Nie znaleziono wpisu.</div>;

  // 3. Właściwy widok artykułu
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-3xl mx-auto p-6 pt-12">
        
        {/* Nawigacja powrotna */}
        <Link to="/" className="inline-flex items-center text-slate-500 hover:text-blue-600 font-medium mb-10 transition-colors">
          <span className="mr-2">&larr;</span> Wróć do listy wpisów
        </Link>
        
        <article>
          {/* Nagłówek artykułu */}
          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center text-slate-500 text-sm">
              <div className="font-semibold text-blue-600 mr-4">{post.authorLogin}</div>
              <div>{new Date(post.createdAt).toLocaleDateString()}</div>
            </div>
          </header>

          {/* Hero Image (Zdjęcie główne) */}
          {post.coverImageUrl && (
            <div className="mb-10 rounded-2xl overflow-hidden shadow-md bg-gray-200">
              <img src={`http://localhost:5268${post.coverImageUrl}`} alt={post.title} className="w-full h-auto object-cover" />
            </div>
          )}

          {/* Główna treść - dangerouslySetInnerHTML pozwala na renderowanie HTML */}
          <div
            className="prose max-w-none text-lg text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>
        <Comments postId={id} />
      </div>
    </div>
  );
};

export default BlogPost;