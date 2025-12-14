import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Filter, LogOut, Trash2 } from 'lucide-react';

const Admin = () => {
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  const [password, setPassword] = useState('');
  const [reviews, setReviews] = useState([]);
  const [groups, setGroups] = useState([]);
  const [filters, setFilters] = useState({ group: '', minAge: '', maxAge: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, filters]);

  useEffect(() => {
    axios.get('/api/groups').then(res => setGroups(res.data.data));
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.group) params.append('group', filters.group);
      if (filters.minAge) params.append('minAge', filters.minAge);
      if (filters.maxAge) params.append('maxAge', filters.maxAge);

      const res = await axios.get(`/api/admin/reviews?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(res.data.data);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/admin/login', { password });
      const t = res.data.token;
      setToken(t);
      localStorage.setItem('adminToken', t);
    } catch (error) {
      alert('Неверный пароль');
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('adminToken');
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    try {
      await axios.delete(`/api/admin/review/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(reviews.filter(r => r.id !== id));
    } catch (error) {
      console.error(error);
      alert('Ошибка при удалении');
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Group', 'Age', 'Rating', 'Likes', 'Dislikes', 'Suggestions', 'Date'];
    const csvContent = [
      headers.join(','),
      ...reviews.map(r => [
        r.id,
        `"${(r.name || 'Аноним').replace(/"/g, '""')}"`,
        `"${r.group_name}"`,
        r.age,
        r.interest_rating,
        `"${(r.likes || '').replace(/"/g, '""')}"`,
        `"${(r.dislikes || '').replace(/"/g, '""')}"`,
        `"${(r.suggestions || '').replace(/"/g, '""')}"`,
        r.created_at
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reviews_export_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  if (!token) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="card w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-center">Вход для администратора</h2>
          <form onSubmit={login} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль"
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">Войти</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold">Админ-панель</h2>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 py-2 px-4">
            <Download size={18} /> Экспорт CSV
          </button>
          <button onClick={logout} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50 py-2 px-4">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col sm:flex-row flex-wrap gap-4 items-end">
        <div className="w-full sm:flex-1 min-w-[200px]">
          <label className="text-xs text-gray-500 mb-1 block">Группа</label>
          <select 
            className="input-field py-2"
            value={filters.group}
            onChange={e => setFilters({...filters, group: e.target.value})}
          >
            <option value="">Все группы</option>
            {groups.map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
          </select>
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="flex-1 sm:w-24">
            <label className="text-xs text-gray-500 mb-1 block">Мин. возраст</label>
            <input 
              type="number" 
              className="input-field py-2"
              value={filters.minAge}
              onChange={e => setFilters({...filters, minAge: e.target.value})}
            />
          </div>
          <div className="flex-1 sm:w-24">
            <label className="text-xs text-gray-500 mb-1 block">Макс. возраст</label>
            <input 
              type="number" 
              className="input-field py-2"
              value={filters.maxAge}
              onChange={e => setFilters({...filters, maxAge: e.target.value})}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full text-left text-sm table-fixed">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th className="p-4 w-16">ID</th>
              <th className="p-4 w-32">Имя</th>
              <th className="p-4 w-32">Группа</th>
              <th className="p-4 w-20">Возраст</th>
              <th className="p-4 w-20">Оценка</th>
              <th className="p-4">Нравится</th>
              <th className="p-4">Не нравится</th>
              <th className="p-4">Предложения</th>
              <th className="p-4 w-24">Дата</th>
              <th className="p-4 w-20">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="10" className="p-8 text-center">Загрузка...</td></tr>
            ) : reviews.length === 0 ? (
              <tr><td colSpan="10" className="p-8 text-center text-gray-400">Нет отзывов</td></tr>
            ) : (
              reviews.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="p-4 font-mono text-xs text-gray-400 break-all">#{r.id}</td>
                  <td className="p-4 font-medium text-gray-900 break-words">
                    {r.name ? r.name : <span className="text-gray-400 italic">Аноним</span>}
                  </td>
                  <td className="p-4 font-medium break-words">{r.group_name}</td>
                  <td className="p-4">{r.age}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      r.interest_rating >= 4 ? 'bg-green-100 text-green-700' :
                      r.interest_rating === 3 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {r.interest_rating}/5
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 whitespace-pre-wrap break-words">{r.likes}</td>
                  <td className="p-4 text-gray-600 whitespace-pre-wrap break-words">{r.dislikes}</td>
                  <td className="p-4 text-gray-600 whitespace-pre-wrap break-words">{r.suggestions}</td>
                  <td className="p-4 text-gray-400 text-xs">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <button 
                      onClick={() => deleteReview(r.id)} 
                      className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Удалить отзыв"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admin;
