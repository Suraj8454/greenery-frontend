
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, Clock, MessageCircle } from 'lucide-react';
import { api, mediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ReviewReminderPopup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setVisible(false);
      return;
    }

    let cancelled = false;

    const loadReminders = async () => {
      setLoading(true);

      try {
        const result = await api('/reviews/reminders/pending');

        if (cancelled) return;

        const pending = Array.isArray(result?.items) ? result.items : [];

        setItems(pending);
        setIndex(0);
        setVisible(pending.length > 0);
      } catch (error) {
        console.error('Review reminder load error:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadReminders();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const current = items[index];

  const updateReminder = async (action) => {
    if (!current || saving) return;

    setSaving(true);

    try {
      await api(`/reviews/reminders/${current.reminder_id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action })
      });

      const nextItems = items.filter((_, i) => i !== index);

      setItems(nextItems);

      if (nextItems.length === 0) {
        setVisible(false);
        setIndex(0);
      } else {
        setIndex((oldIndex) => Math.min(oldIndex, nextItems.length - 1));
      }
    } catch (error) {
      alert(error.message || 'Unable to update reminder.');
    } finally {
      setSaving(false);
    }
  };

  const openReview = () => {
    if (!current) return;

    setVisible(false);
    navigate(`/review/order-item/${current.order_item_id}`);
  };

  if (!visible || !current || loading) return null;

  const image = mediaUrl(current.image);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

        <button
          type="button"
          onClick={() => setVisible(false)}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-gray-500 shadow"
          aria-label="Close"
        >
          <X size={19} />
        </button>

        <div className="bg-gradient-to-br from-green-900 to-green-700 px-6 pb-8 pt-8 text-white">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Star size={28} fill="currentColor" />
          </div>

          <p className="text-sm font-medium text-green-100">Cityscape Greenery</p>
          <h2 className="mt-2 text-2xl font-bold">How was your purchase?</h2>
          <p className="mt-2 text-sm text-green-100">
            Your feedback helps other plant lovers make better choices.
          </p>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {image ? (
                <img
                  src={image}
                  alt={current.product_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl">🌿</div>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-700">
                Delivered order
              </p>
              <h3 className="mt-1 line-clamp-2 font-bold text-gray-900">
                {current.product_name}
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Order #{current.order_id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openReview}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3.5 font-semibold text-white transition hover:bg-green-900"
          >
            <Star size={18} />
            Write a Review
          </button>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => updateReminder('later')}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <Clock size={16} />
              Later
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => updateReminder('dismissed')}
              className="rounded-xl border border-gray-200 px-3 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Don't ask again
            </button>
          </div>

          {items.length > 1 && (
            <p className="mt-4 text-center text-xs text-gray-400">
              {index + 1} of {items.length} pending reviews
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewReminderPopup;
