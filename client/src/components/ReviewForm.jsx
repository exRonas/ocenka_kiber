import React, { useState } from 'react';
import axios from 'axios';
import { Smile, Frown, Meh, Heart, ThumbsUp, AlertCircle } from 'lucide-react';

const ReviewForm = ({ fingerprintId, groups, onSubmit, initialData = null, isEditing = false, onCancel }) => {
  const [formData, setFormData] = useState({
    group_name: initialData?.group_name || '',
    age: initialData?.age || '',
    interest_rating: initialData?.interest_rating || 0,
    likes: initialData?.likes || '',
    dislikes: initialData?.dislikes || '',
    suggestions: initialData?.suggestions || '',
    name: initialData?.name || ''
  });
  const [showNameInput, setShowNameInput] = useState(!!initialData?.name);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleNameInput = () => {
    if (showNameInput) {
      // Clearing name if switching to anonymous
      setFormData(prev => ({ ...prev, name: '' }));
    }
    setShowNameInput(!showNameInput);
  };

  const setRating = (rating) => {
    setFormData(prev => ({ ...prev, interest_rating: rating }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.group_name || !formData.age || !formData.interest_rating) {
      setError('Пожалуйста, заполни все обязательные поля (группа, возраст, оценка).');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...formData, fingerprint_id: fingerprintId };
      let res;
      if (isEditing) {
        res = await axios.put(`/api/review/${initialData.id}`, payload);
      } else {
        res = await axios.post('/api/review', payload);
      }
      
      // If creating, the ID is in res.data.id. If updating, we keep the old ID.
      const savedReview = { 
        ...payload, 
        id: isEditing ? initialData.id : res.data.id,
        created_at: isEditing ? initialData.created_at : new Date().toISOString()
      };
      
      onSubmit(savedReview);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Произошла ошибка. Попробуй еще раз.');
    } finally {
      setSubmitting(false);
    }
  };

  const RatingIcon = ({ value, icon: Icon, label }) => (
    <button
      type="button"
      onClick={() => setRating(value)}
      className={`flex flex-col items-center p-3 rounded-xl transition-all ${
        formData.interest_rating === value 
          ? 'bg-primary text-white scale-110 shadow-md' 
          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
      }`}
    >
      <Icon size={32} />
      <span className="text-xs mt-1 font-medium">{label}</span>
    </button>
  );

  return (
    <div className="card animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-6 text-primary">
        {isEditing ? '✏️ Редактировать отзыв' : '👋 Привет! Расскажи, как дела?'}
      </h2>
      
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Group & Age */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Твоя группа *</label>
            <select 
              name="group_name" 
              value={formData.group_name} 
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Выбери группу...</option>
              {groups.map(g => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Твой возраст *</label>
            <input 
              type="number" 
              name="age" 
              value={formData.age} 
              onChange={handleChange}
              placeholder="Сколько тебе лет?"
              className="input-field"
              min="5" max="18"
            />
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
            Насколько тебе интересно на занятиях? *
          </label>
          <div className="flex flex-wrap justify-center gap-3 max-w-md mx-auto">
            <RatingIcon value={1} icon={Frown} label="Скучно" />
            <RatingIcon value={2} icon={Meh} label="Так себе" />
            <RatingIcon value={3} icon={Smile} label="Норм" />
            <RatingIcon value={4} icon={ThumbsUp} label="Интересно" />
            <RatingIcon value={5} icon={Heart} label="Супер!" />
          </div>
        </div>

        {/* Name Toggle */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Хочешь представиться?</label>
            <button 
              type="button"
              onClick={toggleNameInput}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${showNameInput ? 'bg-primary' : 'bg-gray-200'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showNameInput ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
          <p className="text-xs text-gray-500 mb-3">
            {showNameInput ? 'Впиши свое имя ниже.' : 'Твой отзыв будет анонимным.'}
          </p>
          
          {showNameInput && (
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange}
              placeholder="Твое имя и фамилия"
              className="input-field animate-fade-in"
              maxLength={100}
            />
          )}
        </div>

        {/* Text Areas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Что тебе нравится больше всего?</label>
          <textarea 
            name="likes" 
            value={formData.likes} 
            onChange={handleChange}
            placeholder="Например: игры, учитель, друзья..."
            className="input-field h-24 resize-none"
            maxLength={1000}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Что тебе НЕ нравится или мешает?</label>
          <textarea 
            name="dislikes" 
            value={formData.dislikes} 
            onChange={handleChange}
            placeholder="Например: шум, сложные задания..."
            className="input-field h-24 resize-none"
            maxLength={1000}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Что бы ты хотел изменить?</label>
          <textarea 
            name="suggestions" 
            value={formData.suggestions} 
            onChange={handleChange}
            placeholder="Твои идеи..."
            className="input-field h-24 resize-none"
            maxLength={1000}
          />
        </div>

        <div className="flex gap-3 pt-4">
          {isEditing && (
            <button 
              type="button" 
              onClick={onCancel}
              className="btn-secondary flex-1"
            >
              Отмена
            </button>
          )}
          <button 
            type="submit" 
            disabled={submitting}
            className="btn-primary flex-1"
          >
            {submitting ? 'Отправка...' : (isEditing ? 'Сохранить' : 'Отправить отзыв!')}
          </button>
        </div>

      </form>
    </div>
  );
};

export default ReviewForm;
