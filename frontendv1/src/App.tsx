import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Dashboard } from './pages/dashboard/Dashboard';
import { Workspace } from './pages/projects/Projects';
import { Editor } from './pages/editor/Editor';
import Editor1 from './pages/editor1/Editor1';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Rutas de Autenticación */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Rutas del Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Rutas de Workspace */}
          <Route path="/workspace/:workspaceId" element={<Workspace />} />
          
          {/* Rutas del Editor */}
          <Route path="/editor/:projectId" element={<Editor />} />
          <Route path="/editor1/:projectId" element={<Editor1 />} />
          
          {/* Redirección por defecto */}
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
