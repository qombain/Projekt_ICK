import { React, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

export default function PostView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [postData, commentsData] = await Promise.all([
          api.getPost(id),
          api.getComments(id)
        ]);
        setPost(postData);
        setComments(commentsData.$values || commentsData);
      } catch (err) {
        console.error(err);
        setError('Nie udało się załadować danych posta.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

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

  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded w-3/4 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
        <span className="block sm:inline">{error}</span>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/admin/posts')}
        className="mb-6 text-slate-600 font-bold px-4 py-2 rounded-xl hover:bg-gray-200 transition-colors focus:ring-4 focus:ring-slate-200"
      >
        &larr; Powrót do listy
      </button>

      <article>
        <header className="mb-6 border-b pb-6">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">{post.title}</h1>
          <p className="text-sm text-gray-500">
            Autor: <span className="font-semibold text-gray-700">{post.authorLogin}</span>
          </p>
        </header>
        
        {post.coverImageUrl && (
          <div className="mb-6">
            <img src={`http://localhost:5268${post.coverImageUrl}`} alt="Okładka posta" className="w-full h-auto rounded-lg shadow-md" />
          </div>
        )}

        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-t pt-6">Komentarze</h2>
        {comments.length === 0 ? (
          <p className="text-gray-500">Brak komentarzy do wyświetlenia.</p>
        ) : (
          <ul className="space-y-6">
            {comments.map(comment => (
              <li key={comment.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-gray-800">{comment.authorLogin}</p>
                    <p className="text-xs text-gray-500 mb-2">{new Date(comment.createdAt).toLocaleString()}</p>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveComment(comment.id)}
                    className="bg-red-500 text-white font-bold px-3 py-1 rounded-md hover:bg-red-600 transition-colors text-xs"
                  >
                    Usuń
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}