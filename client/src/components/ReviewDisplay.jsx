import React, { useState } from 'react';
import axios from 'axios';
import ReviewForm from './ReviewForm';
import { Edit2, Trash2, Star } from 'lucide-react';

const ReviewDisplay = ({ review, fingerprintId, onDelete, onUpdate, groups }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm('Ты уверен, что хочешь удалить свой отзыв?')) return;
    
    setIsDeleting(true);
    try {
      await axios.delete(`/api/review/${review.id}?fingerprint_id=${fingerprintId}`);
      onDelete();
    } catch (error) {
      console.error("Failed to delete", error);
      alert("Не удалось удалить отзыв.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <ReviewForm 
        fingerprintId={fingerprintId}
        groups={groups}
        initialData={review}
        isEditing={true}
        onSubmit={(updatedReview) => {
          onUpdate(updatedReview);
          setIsEditing(false);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="card space-y-6">
      <div className="text-center border-b pb-4">
        <h2 className="text-2xl font-bold text-primary mb-2">Твой отзыв принят! 🎉</h2>
        <p className="text-gray-500">Спасибо, что поделился мнением.</p>
        {review.name && (
          <p className="text-sm font-medium text-primary mt-2">Автор: {review.name}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-50 p-3 rounded-lg">
          <span className="block text-gray-400 text-xs uppercase">Группа</span>
          <span className="font-semibold">{review.group_name}</span>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <span className="block text-gray-400 text-xs uppercase">Возраст</span>
          <span className="font-semibold">{review.age} лет</span>
        </div>
      </div>

      <div className="bg-yellow-50 p-4 rounded-xl flex items-center justify-center gap-2 text-yellow-700 font-bold text-lg">
        <Star className="fill-yellow-400 text-yellow-400" />
        Оценка интереса: {review.interest_rating}/5
      </div>

      <div className="space-y-4">
        {review.likes && (
          <div>
            <h3 className="font-medium text-green-600 mb-1">Что нравится:</h3>
            <p className="bg-green-50 p-3 rounded-lg text-gray-700">{review.likes}</p>
          </div>
        )}
        {review.dislikes && (
          <div>
            <h3 className="font-medium text-red-600 mb-1">Что не нравится:</h3>
            <p className="bg-red-50 p-3 rounded-lg text-gray-700">{review.dislikes}</p>
          </div>
        )}
        {review.suggestions && (
          <div>
            <h3 className="font-medium text-purple-600 mb-1">Предложения:</h3>
            <p className="bg-purple-50 p-3 rounded-lg text-gray-700">{review.suggestions}</p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
        <button 
          onClick={() => setIsEditing(true)}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <Edit2 size={18} /> Изменить
        </button>
        <button 
          onClick={handleDelete}
          disabled={isDeleting}
          className="bg-red-50 text-red-600 border border-red-100 px-6 py-3 rounded-xl font-semibold hover:bg-red-100 transition-all flex-1 flex items-center justify-center gap-2"
        >
          <Trash2 size={18} /> {isDeleting ? '...' : 'Удалить'}
        </button>
      </div>
    </div>
  );
};

export default ReviewDisplay;
