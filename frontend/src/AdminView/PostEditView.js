import { React, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Select from 'react-select';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import '@ckeditor/ckeditor5-build-classic/build/translations/pl';

import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

export default function PostEditView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [newCoverImage, setNewCoverImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postData, tagsData] = await Promise.all([
          api.getPost(id),
          api.getTags()
        ]);

        setTitle(postData.title);
        setContent(postData.content);
        setSelectedTags(postData.tags || []);
        setCoverImageUrl(postData.coverImageUrl || '');
        setTags(tagsData.$values || tagsData);
        setIsLoading(false);
      } catch (error) {
        console.error(error);
        setError('Nie udało się załadować danych do edycji.');
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const submitPost = async (e) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Tytuł jest wymagany.');
      return;
    }
    if (!content.trim()) {
      setError('Treść nie może być pusta.');
      return;
    }

    let finalCoverImageUrl = coverImageUrl;
    if (newCoverImage) {
      try {
        const uploadResponse = await api.uploadFile(newCoverImage, token);
        finalCoverImageUrl = uploadResponse.url;
      } catch (uploadError) {
        console.error(uploadError);
        setError('Wystąpił błąd podczas przesyłania nowego obrazka.');
        return;
      }
    }

    const postData = {
      title,
      content,
      coverImageUrl: finalCoverImageUrl,
      tags: selectedTags
    };

    try {
      await api.updatePost(id, postData, token);
      navigate('/admin/posts');
    } catch (error) {
      console.error(error);
      setError('Wystąpił błąd podczas aktualizacji posta. Spróbuj ponownie.');
    }
  };

  const tagsSelect = tags.map(tag => ({
    value: tag,
    label: tag
  }));

  const customSelectStyles = {
    control: (provided) => ({
      ...provided,
      borderColor: '#d1d5db',
      borderRadius: '0.75rem',
      padding: '0.5rem',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#9ca3af',
      }
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: '#e5e7eb',
      borderRadius: '0.5rem',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: '#1f2937',
      fontWeight: 500,
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: '#4b5563',
      '&:hover': {
        backgroundColor: '#d1d5db',
        color: '#1f2937',
      },
    }),
  };

  if (isLoading) {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Ładowanie edytora...</h1>
            <div className="animate-pulse space-y-8">
                <div className="h-10 bg-gray-200 rounded-xl w-1/2"></div>
                <div className="h-16 bg-gray-200 rounded-xl w-full"></div>
                <div className="h-16 bg-gray-200 rounded-xl w-full"></div>
                <div className="h-64 bg-gray-200 rounded-xl w-full"></div>
                <div className="h-12 bg-gray-200 rounded-xl w-32 self-end"></div>
            </div>
        </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Edycja posta</h1>

      <form onSubmit={submitPost} className="space-y-8">
        {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <div>
            <label htmlFor="title" className="block text-lg font-bold text-gray-800 mb-2">
                Tytuł posta
            </label>
            <input
            id="title"
            type="text"
            placeholder="Wpisz chwytliwy tytuł..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-4 focus:ring-slate-200 focus:border-slate-500 transition-shadow"
            required
            />
        </div>

        <div>
            <label htmlFor="coverImage" className="block text-lg font-bold text-gray-800 mb-2">
                Zdjęcie okładkowe
            </label>
            {coverImageUrl && (
                <div className="mb-4">
                    <img src={`http://localhost:5268${coverImageUrl}`} alt="Podgląd okładki" className="w-full h-auto max-h-80 rounded-lg object-cover" />
                    <button type="button" onClick={() => setCoverImageUrl('')} className="mt-2 text-red-600 hover:text-red-800">Usuń obecne zdjęcie</button>
                </div>
            )}
            <input
                id="coverImage"
                type="file"
                onChange={(e) => setNewCoverImage(e.target.files[0])}
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-4 focus:ring-slate-200 focus:border-slate-500 transition-shadow"
            />
        </div>

        <div>
            <label htmlFor="tags" className="block text-lg font-bold text-gray-800 mb-2">
                Wybierz Tagi
            </label>
            <Select
                id="tags"
                isMulti
                options={tagsSelect}
                styles={customSelectStyles}
                value={tagsSelect.filter(option => selectedTags.includes(option.value))}
                onChange={(selected) => {
                    setSelectedTags(selected.map(item => item.value));
                }}
                placeholder="Wybierz lub dodaj tagi..."
                noOptionsMessage={() => 'Brak dostępnych tagów'}
            />
        </div>

        <div>
            <label className="block text-lg font-bold text-gray-800 mb-2">
                Treść artykułu
            </label>
            <CKEditor
                editor={ClassicEditor}
                config={{
                    language: 'pl',
                    placeholder: 'Wpisz treść posta...'
                }}
                data={content}
                onChange={(event, editor) => {
                    const data = editor.getData();
                    setContent(data);
                }}
            />
        </div>

        <div className="flex justify-between items-center">
            <button
                type="button"
                onClick={() => navigate(`/admin/posts`)}
                className="text-slate-600 font-bold px-8 py-3 rounded-xl hover:bg-gray-200 transition-colors focus:ring-4 focus:ring-slate-200"
            >
                Anuluj
            </button>
            <button 
                type="submit"
                className="bg-slate-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-slate-800 transition-colors focus:ring-4 focus:ring-slate-200"
            >
                Zapisz zmiany
            </button>
        </div>
      </form>
    </div>
  );
}