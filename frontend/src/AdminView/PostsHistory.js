import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useDebounce } from '../useDebounce';
import { useAuth } from '../contexts/AuthContext';

export default function PostsHistory() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(search, 500);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    api.getPosts({ searchPhrase: debouncedSearch, pageSize: 100 })
      .then(data => {
        setPosts(data || []);
      })
      .catch(err => {
        console.error(err);
        setError('Nie udało się załadować postów.');
      })
      .finally(() => setIsLoading(false));
  }, [debouncedSearch]);

  const handleRemovePost = async (id) => {
    const confirmed = window.confirm("Czy na pewno chcesz usunąć ten post?");
    if (!confirmed) return;

    try {
      await api.deletePost(id, token);
      setPosts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
      setError('Nie udało się usunąć posta.');
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Zarządzaj postami</h2>
        <input
          type="text"
          value={search}
          placeholder="Wyszukaj posty..."
          onChange={e => setSearch(e.target.value)}
          className="w-1/3 p-2 border border-gray-300 rounded-lg"
        />
      </div>

      {isLoading ? (
        <p>Ładowanie postów...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <p className="text-gray-500">Brak postów do wyświetlenia.</p>
          ) : (
            posts.map(post => (
              <div key={post.id} className="bg-gray-50 p-4 rounded-lg shadow-sm flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{post.title}</h3>
                  <p className="text-sm text-gray-500">Autor: {post.authorLogin}</p>
                  <div className="flex space-x-2 mt-1">
                    {post.tags?.map(tag => (
                      <span key={tag} className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigate(`/admin/posts/${post.id}`)}
                    className="bg-blue-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Podgląd
                  </button>
                  <button
                    onClick={() => navigate(`/admin/posts/edit/${post.id}`)}
                    className="bg-yellow-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                  >
                    Edytuj
                  </button>
                  <button
                    onClick={() => handleRemovePost(post.id)}
                    className="bg-red-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Usuń
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}