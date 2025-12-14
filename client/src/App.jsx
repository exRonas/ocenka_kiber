import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <header className="bg-white shadow-sm py-4">
          <div className="container mx-auto px-4 flex justify-between items-center">
            <h1 className="text-xl font-bold text-primary">🌟 Твой Отзыв</h1>
          </div>
        </header>
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <footer className="bg-white py-4 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Образовательный Центр</p>
          <a href="/admin" className="text-xs text-gray-300 hover:text-gray-500 mt-2 inline-block transition-colors">
            Вход для администратора
          </a>
        </footer>
      </div>
    </Router>
  );
}

export default App;
