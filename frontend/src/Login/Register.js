import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

async function registerUser(credentials) {
  const response = await fetch('http://localhost:5268/api/login/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error(`Registration failed: ${response.statusText}`);
  }

  return true;
}

export default function Register() {
  let navigate = useNavigate();

  const [username, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError('Proszę wypełnić wszystkie pola');
      return;
    }

    if (password !== repeatPassword) {
      setError('Hasła nie są takie same');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await registerUser({ login: username, password });
      navigate('/login', { state: { message: 'Konto zostało utworzone!' } });
    } catch (err) {
      setError(err.message || 'Wystąpił błąd podczas rejestracji');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-center text-gray-900">Zarejestruj się</h1>
        {error && <div className="text-red-500 text-center">{error}</div>}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-bold text-gray-600 block">
              Nazwa użytkownika
            </label>
            <input
              type="text"
              className="w-full p-2 mt-1 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              onChange={(e) => setUserName(e.target.value)}
              disabled={loading}
              value={username}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-600 block">
              Hasło
            </label>
            <input
              type="password"
              className="w-full p-2 mt-1 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              value={password}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-600 block">
              Powtórz hasło
            </label>
            <input
              type="password"
              className="w-full p-2 mt-1 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              onChange={(e) => setRepeatPassword(e.target.value)}
              disabled={loading}
              value={repeatPassword}
            />
          </div>
          <div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-slate-900 text-white rounded-md hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
              disabled={loading || password !== repeatPassword}
            >
              {loading ? 'Rejestrowanie...' : 'Zarejestruj się'}
            </button>
          </div>
        </form>
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Masz już konto?{' '}
            <Link to="/login" className="font-medium text-slate-900 hover:underline">
              Zaloguj się
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}