
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Star, ArrowLeft, CheckCircle } from 'lucide-react';
import { api } from '../utils/api';

const PopupReviewPage = () => {
  const { orderItemId } = useParams();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async (event) => {
    event.preventDefault();

    if (review.trim().length < 5) {
      alert('Please write at least 5 characters.');
      return;
    }

    setLoading(true);

    try {
      const result = await api(`/reviews/order-item/${orderItemId}`, {
        method: 'POST',
        body: JSON.stringify({ rating, title, review })
      });

      setSuccess(true);
      setTimeout(() => navigate(-1), 1800);
    } catch (error) {
      alert(error.message || 'Unable to submit review.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fcfbf7] p-5">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
          <CheckCircle className="mx-auto text-green-700" size={55} />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Thank you!</h1>
          <p className="mt-2 text-gray-600">
            Your review has been submitted for approval.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfbf7] px-4 py-10">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-600"
        >
          <ArrowLeft size={17} /> Back
        </button>

        <form onSubmit={submit} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Cityscape Greenery
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Write your product review
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Share your honest experience with this product.
          </p>

          <div className="mt-7">
            <label className="block text-sm font-semibold text-gray-800">
              Your rating
            </label>

            <div className="mt-3 flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="rounded-lg p-1"
                  aria-label={`${star} stars`}
                >
                  <Star
                    size={32}
                    className={star <= rating ? 'text-amber-400' : 'text-gray-300'}
                    fill={star <= rating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Review title (optional)
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={180}
              placeholder="Give your review a title"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
            />
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Your review
            </label>
            <textarea
              required
              minLength={5}
              maxLength={5000}
              rows={6}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="What did you like about this product?"
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {review.length}/5000
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-green-800 px-5 py-3.5 font-semibold text-white hover:bg-green-900 disabled:opacity-60"
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PopupReviewPage;
