import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import './App.css';
import Dashboard from './Dashboard/Dashboard';
import AdminView from './AdminView/AdminView';
import AdminLayout from './AdminView/AdminLayout';
import PostsHistory from './AdminView/PostsHistory';
import CreatePost from './AdminView/CreatePost';
import CommentsAdmin from './AdminView/CommentsAdmin';
import PostView from './AdminView/PostView';
import PostEditView from './AdminView/PostEditView';
import Navbar from './components/Navbar';
import BlogFeed from './Blog/BlogFeed';
import BlogPost from './Blog/BlogPost';


import Login from './Login/Login';
import Register from './Login/Register';
import Preferences from './Preferences/Preferences';
import useToken from './useToken';
import ProtectedRoute from './ProtectedRoute/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';


//TODO
//EDYCJA POSTOW
//POPRAWNE WYŚWIETLANIAE POSTÓW - Panel adnimistartora
//Lista Komentarzy usuwanie komentarzy
//

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="wrapper">
          <Navbar />
          <Routes>

            <Route path="/" element={<BlogFeed />} />
            <Route path="/post/:id" element={<BlogPost />} />
            <Route path="/login" element={<Login />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminView />} />
              <Route path="posts" element={<PostsHistory />} />
              <Route path="create" element={<CreatePost />} />
              <Route path="comments" element={<CommentsAdmin />} />
              <Route path="posts/:id" element={<PostView />} />
              <Route path="posts/edit/:id" element={<PostEditView />} />
            </Route>

            <Route
              path="/preferences"
              element={
                <ProtectedRoute>
                  <Preferences />
                </ProtectedRoute>
              }
            />

            <Route path="/register" element={<Register />} />

          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;