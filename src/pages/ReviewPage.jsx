
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, mediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function ReviewPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadReview = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api(
          `/reviews/token/${encodeURIComponent(token)}`
        );

        if (active) setProduct(response.review);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReview();

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!loading && product && !user) {
      navigate('/login', {
        replace: true,
        state: { from: `/review/${token}` },
      });
    }
  }, [loading, product, user, navigate, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      navigate('/login', {
        state: { from: `/review/${token}` },
      });
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const response = await api(
        `/reviews/token/${encodeURIComponent(token)}`,
        {
          method: 'POST',
          body: JSON.stringify({ rating, title, review }),
        }
      );

      setSuccess(response.message || 'Review submitted successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading your review...
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5">
        <div className="max-w-md w-full text-center bg-white rounded-2xl shadow p-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Review link unavailable
          </h1>
          <p className="text-gray-600 mt-3">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 rounded-xl bg-green-800 text-white px-6 py-3"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f5f7f2] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-sm uppercase tracking-widest text-green-800">
            Cityscape Greenery Pvt Ltd
          </p>
          <h1 className="text-3xl font-semibold mt-3 text-gray-900">
            Share your experience
          </h1>
          <p className="text-gray-600 mt-2">
            Your feedback helps other plant lovers shop confidently.
          </p>
        </div>

        {success ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <div className="text-5xl mb-4">🌿</div>
            <h2 className="text-2xl font-semibold text-green-900">
              Thank you for your review!
            </h2>
            <p className="text-gray-600 mt-3">{success}</p>
            <p className="text-sm text-gray-500 mt-2">
              Your review will appear after admin approval.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 rounded-xl bg-green-800 text-white px-6 py-3"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-sm p-6 md:p-8"
          >
            <div className="flex gap-4 items-center border-b pb-6 mb-6">
              {product.image && (
                <img
                  src={mediaUrl(product.image)}
                  alt={product.productName}
                  className="w-24 h-24 rounded-xl object-cover bg-gray-100"
                />
              )}
              <div>
                <h2 className="font-semibold text-lg text-gray-900">
                  {product.productName}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Order #{product.orderId}
                </p>
                <p className="text-sm text-gray-500">
                  Quantity: {product.quantity}
                </p>
              </div>
            </div>

            <label className="block font-medium text-gray-800 mb-3">
              Your rating
            </label>

            <div className="flex gap-2 mb-7" role="group" aria-label="Product rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  aria-pressed={rating === star}
                  className={`text-4xl transition ${
                    star <= rating ? 'text-amber-400' : 'text-gray-300'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <label className="block font-medium text-gray-800 mb-2">
              Review title (optional)
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={180}
              placeholder="Give your review a title"
              className="w-full border rounded-xl px-4 py-3 mb-5 outline-none focus:ring-2 focus:ring-green-700"
            />

            <label className="block font-medium text-gray-800 mb-2">
              Your experience
            </label>
            <textarea
              required
              minLength={5}
              maxLength={5000}
              rows={6}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="How was the product? Share your experience..."
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-700"
            />

            {error && (
              <p className="text-red-600 text-sm mt-4">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 rounded-xl bg-green-800 hover:bg-green-900 disabled:opacity-60 text-white font-medium py-3"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Reviews are checked by our team before appearing publicly.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
