import { React, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import '@ckeditor/ckeditor5-build-classic/build/translations/pl';

import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

export default function CreatePost() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getTags()
      .then(data => {
        setTags(data.$values || data);
      })
      .catch(err => {
        console.error(err);
        setError('Nie udało się załadować tagów.');
      });
  }, []);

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

    let coverImageUrl = null;
    if (coverImage) {
      try {
        const uploadResponse = await api.uploadFile(coverImage, token);
        coverImageUrl = uploadResponse.url;
      } catch (uploadError) {
        console.error(uploadError);
        setError('Wystąpił błąd podczas przesyłania obrazka.');
        return;
      }
    }

    const postData = {
      title,
      content,
      coverImageUrl,
      tags: selectedTags
    };

    try {
      await api.createPost(postData, token);
      navigate('/admin/posts');
    } catch (error) {
      console.error(error);
      setError('Wystąpił błąd podczas tworzenia posta. Spróbuj ponownie.');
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

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Tworzenie nowego posta</h1>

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
          <input
            id="coverImage"
            type="file"
            onChange={(e) => setCoverImage(e.target.files[0])}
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
            onChange={(event, editor) => {
                const data = editor.getData();
                setContent(data);
            }}
            />
        </div>

        <div className="flex justify-end">
          <button 
            type="submit"
            className="bg-slate-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-slate-800 transition-colors focus:ring-4 focus:ring-slate-200"
          >
            Opublikuj post
          </button>
        </div>
      </form>
    </div>
  );
}