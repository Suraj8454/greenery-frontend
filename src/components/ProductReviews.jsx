
import React, { useEffect, useState } from 'react';
import { Star, UserRound, MessageSquare } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProductReviews = ({ productId }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [myStatus, setMyStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;

    let cancelled = false;

    const load = async () => {
      setLoading(true);

      try {
        const result = await api(`/reviews/product/${productId}`);

        if (!cancelled) setData(result);
      } catch (error) {
        console.error('Product reviews error:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    if (!productId || !user) {
      setMyStatus(null);
      return;
    }

    let cancelled = false;

    api(`/reviews/product/${productId}/mine`)
      .then((result) => {
        if (!cancelled) setMyStatus(result);
      })
      .catch((error) => {
        console.error('My review status error:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, user]);

  const summary = data?.summary;
  const reviews = data?.reviews || [];

  if (loading) {
    return (
      <section className="py-10">
        <div className="h-24 animate-pulse rounded-2xl bg-gray-100" />
      </section>
    );
  }

  return (
    <section className="py-10 sm:py-14">
      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
          Customer feedback
        </p>
        <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Customer Reviews
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <div className="text-4xl font-bold text-gray-900">
            {summary?.average || '0.0'}
          </div>

          <div className="mt-2 flex text-amber-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={17}
                fill={star <= Math.round(summary?.average || 0) ? 'currentColor' : 'none'}
              />
            ))}
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Based on {summary?.total || 0} approved reviews
          </p>

          <div className="mt-5 space-y-2">
            {(summary?.breakdown || []).map((item) => (
              <div key={item.star} className="flex items-center gap-2 text-xs">
                <span className="w-8">{item.star} star</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{
                      width: `${summary?.total ? (item.count / summary.total) * 100 : 0}%`
                    }}
                  />
                </div>
                <span className="w-5 text-right text-gray-500">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {user && myStatus?.alreadyReviewed && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <strong>You have already submitted a review for this product.</strong>
              <p className="mt-1">
                {myStatus.review?.status === 'pending'
                  ? 'Your review is waiting for approval.'
                  : myStatus.review?.status === 'approved'
                    ? 'Your review has been approved.'
                    : 'Your review has been received.'}
              </p>
            </div>
          )}

          {user && myStatus && !myStatus.alreadyReviewed && myStatus.canReview && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
              <div>
                <p className="font-semibold text-gray-900">Purchased this product?</p>
                <p className="text-sm text-gray-600">Share your experience with us.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/review/order-item/${myStatus.orderItemId}`)}
                className="rounded-xl bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
              >
                Write a Review
              </button>
            </div>
          )}

          {!user && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
              Log in with your account to write a review after delivery.
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center">
              <MessageSquare className="mx-auto text-gray-300" size={32} />
              <p className="mt-3 font-semibold text-gray-800">No reviews yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Be the first to share your experience.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-100 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-800">
                      <UserRound size={20} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {review.customer_name || 'Customer'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(review.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        fill={star <= Number(review.rating) ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                </div>

                {review.title && (
                  <h3 className="mt-4 font-semibold text-gray-900">{review.title}</h3>
                )}

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                  {review.review}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
