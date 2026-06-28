import React from 'react';

export default function AdminView() {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Witaj w Panelu Administratora!</h2>
      <p className="text-gray-600">
        To jest Twoje centrum zarządzania blogiem. Możesz tutaj zarządzać postami i komentarzami.
      </p>
        <p className="text-gray-600 mt-2">
            Wybierz jedną z opcji z menu powyżej, aby rozpocząć.
        </p>
    </div>
  );
}
