import React, { useEffect, useState, useMemo } from 'react';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useDebounce } from '../useDebounce';

export default function CommentsAdmin() {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const { token } = useAuth();

  useEffect(() => {
    const fetchAllComments = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const postsData = await api.getPosts({ pageSize: 1000 }); // Get all posts
        const posts = postsData || [];
        
        const commentsPromises = posts.map(post => 
          api.getComments(post.id).then(comments => 
            comments.map(comment => ({ ...comment, postTitle: post.title }))
          )
        );
        
        const commentsByPost = await Promise.all(commentsPromises);
        const allComments = commentsByPost.flat();
        
        setComments(allComments);
      } catch (err) {
        console.error(err);
        setError('Nie udało się załadować komentarzy.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllComments();
  }, []);

  const handleRemoveComment = async (commentId) => {
    const confirmed = window.confirm("Czy na pewno chcesz usunąć ten komentarz?");
    if (!confirmed) return;

    try {
      await api.deleteComment(commentId, token);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (err) {
      console.error(err);
      setError('Nie udało się usunąć komentarza.');
    }
  };

  const filteredComments = useMemo(() => {
    return comments.filter(c =>
      c.content.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      c.authorLogin.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [comments, debouncedSearch]);

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Zarządzaj komentarzami</h2>
        <input
          type="text"
          value={search}
          placeholder="Wyszukaj komentarze..."
          onChange={e => setSearch(e.target.value)}
          className="w-1/3 p-2 border border-gray-300 rounded-lg"
        />
      </div>

      {isLoading ? (
        <p>Ładowanie komentarzy...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="space-y-4">
          {filteredComments.length === 0 ? (
            <p className="text-gray-500">Brak komentarzy do wyświetlenia.</p>
          ) : (
            filteredComments.map(comment => (
              <div key={comment.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-gray-800">{comment.authorLogin}</p>
                    <p className="text-xs text-gray-500 mb-2">
                      w poście: <span className="font-medium">{comment.postTitle}</span>
                    </p>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className="text-xs text-gray-500 mb-2">{new Date(comment.createdAt).toLocaleString()}</p>
                    <button
                      onClick={() => handleRemoveComment(comment.id)}
                      className="bg-red-500 text-white font-semibold px-3 py-1 rounded-md hover:bg-red-600 transition-colors text-xs"
                    >
                      Usuń
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
