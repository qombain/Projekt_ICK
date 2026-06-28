import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useToken from '../useToken';
import api from '../utils/api';

const Comments = ({ postId }) => {
  const { token } = useToken();
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setError(null);
        const data = await api.getComments(postId);
        setComments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchComments();
  }, [postId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const addedComment = await api.addComment(postId, { content: newComment }, token);
      setComments([...comments, addedComment]);
      setNewComment('');

    } catch (err) {
        alert('Nie udało się dodać komentarza. Zaloguj się i spróbuj ponownie.');
    }
  };

  if (isLoading) {
    return (
      <div className="mt-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-20 bg-gray-200 rounded mb-4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="mt-12 text-center text-red-500">{error}</div>
  }

  return (
    <section className="mt-16 pt-10 border-t border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Komentarze ({comments.length})
      </h2>

      {/* Formularz dodawania komentarza (widoczny dla zalogowanych) */}
      {token ? (
        <form onSubmit={handleCommentSubmit} className="mb-10">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Napisz, co myślisz..."
            className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            rows="4"
          />
          <button
            type="submit"
            className="mt-4 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Opublikuj komentarz
          </button>
        </form>
      ) : (
        <div className="mb-10 p-4 bg-gray-100 rounded-lg text-center">
            <p className="text-gray-700">
                Aby dodać komentarz, musisz być zalogowany. {' '}
                <Link to="/login" className="text-blue-600 hover:underline font-semibold">
                    Zaloguj się
                </Link>
            </p>
        </div>
      )}

      {/* Lista komentarzy */}
      <div className="space-y-6">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center mb-2">
                <p className="font-semibold text-gray-800 mr-4">{comment.authorLogin}</p>
                <p className="text-sm text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</p>
              </div>
              <p className="text-gray-700">{comment.content}</p>
            </div>
          ))
        ) : (
          !isLoading && <p className="text-gray-500">Brak komentarzy. Bądź pierwszą osobą, która podzieli się opinią!</p>
        )}
      </div>
    </section>
  );
};

export default Comments;