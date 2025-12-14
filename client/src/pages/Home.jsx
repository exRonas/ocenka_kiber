import React, { useState, useEffect } from 'react';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import axios from 'axios';
import ReviewForm from '../components/ReviewForm';
import ReviewDisplay from '../components/ReviewDisplay';
import { Loader2 } from 'lucide-react';

const Home = () => {
  const [fingerprintId, setFingerprintId] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    const init = async () => {
      try {
        // 1. Get Fingerprint
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        const visitorId = result.visitorId;
        setFingerprintId(visitorId);

        // 2. Fetch Groups
        const groupsRes = await axios.get('/api/groups');
        setGroups(groupsRes.data.data);

        // 3. Check for existing review
        const reviewRes = await axios.get(`/api/review/${visitorId}`);
        if (reviewRes.data.data) {
          setReview(reviewRes.data.data);
        }
      } catch (error) {
        console.error("Error initializing:", error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleReviewSubmit = (newReview) => {
    setReview(newReview);
  };

  const handleReviewDelete = () => {
    setReview(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary w-10 h-10" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {review ? (
        <ReviewDisplay 
          review={review} 
          fingerprintId={fingerprintId} 
          onDelete={handleReviewDelete}
          onUpdate={handleReviewSubmit}
          groups={groups}
        />
      ) : (
        <ReviewForm 
          fingerprintId={fingerprintId} 
          groups={groups} 
          onSubmit={handleReviewSubmit} 
        />
      )}
    </div>
  );
};

export default Home;
