import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useDebounce } from '../useDebounce';

// 1. Komponent ładowania (Skeleton Loader)
const PostSkeleton = () => (
  <div className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
    <div className="h-48 bg-gray-200 w-full"></div>
    <div className="p-6 flex-grow flex flex-col">
      <div className="flex justify-between mb-4">
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
      </div>
      <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
      <div className="mt-auto h-12 bg-gray-200 rounded-xl w-full"></div>
    </div>
  </div>
);

// 2. Komponent pojedynczego wpisu (PostCard)
const PostCard = ({ id, title, summary, author, imageUrl }) => (
  <article className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
    <Link to={`/post/${id}`} className="block h-48 overflow-hidden bg-gray-200">
        {imageUrl ? (
            <img src={`http://localhost:5268${imageUrl}`} alt={title} className="w-full h-full object-cover" />
        ) : (
            <div className="w-full h-full bg-gray-300"></div> // Placeholder
        )}
    </Link>
    
    <div className="p-6 flex-grow flex flex-col">
      <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
        <span className="font-semibold text-blue-600">{author}</span>
      </div>
      
      <h2 className="text-2xl font-bold text-gray-900 mb-3 leading-tight">
        <Link to={`/post/${id}`} className="hover:text-blue-600 transition-colors">{title}</Link>
      </h2>
      <p className="text-gray-600 mb-6 flex-grow line-clamp-3">{summary}</p>
      
      {/* Przycisk Link z React Routera, nawigujący do pełnego wpisu */}
      <Link 
        to={`/post/${id}`} 
        className="mt-auto block text-center w-full bg-slate-900 text-white font-medium px-5 py-3 rounded-xl hover:bg-slate-800 transition-colors focus:ring-4 focus:ring-slate-200"
      >
        Czytaj artykuł
      </Link>
    </div>
  </article>
);

// 3. Główny widok przeglądania wpisów
const BlogFeed = () => {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const response = await api.getPosts({ searchPhrase: debouncedSearchTerm });
        setPosts(response);
        setIsLoading(false);
      } catch (err) {
        setError('Nie udało się pobrać wpisów.');
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [debouncedSearchTerm]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Obsługa stanu ładowania z wyświetleniem skeletonów
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
        <h1 className="text-4xl font-extrabold mb-10 text-gray-900 tracking-tight">Najnowsze wpisy na blogu</h1>
        <div className="mb-8">
          <input
            type="text"
            placeholder="Szukaj postów..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full p-4 border border-gray-300 rounded-xl"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => <PostSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  // Obsługa błędów
  if (error) return <div className="text-center p-12 text-red-500 font-medium text-lg">{error}</div>;

  // Główny widok listy
  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold mb-10 text-gray-900 tracking-tight">Najnowsze wpisy na blogu</h1>
      
      <div className="mb-8">
        <input
          type="text"
          placeholder="Szukaj postów..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full p-4 border border-gray-300 rounded-xl"
        />
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-500 text-lg">Brak wpisów do wyświetlenia.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map(post => (
            <PostCard
              key={post.id}
              id={post.id}
              title={post.title}
              summary={post.contentSnippet}
              author={post.authorLogin}
              imageUrl={post.coverImageUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogFeed;