import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
} from 'framer-motion';

import {
  Star,
  Quote,
  Leaf,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

import { api, mediaUrl } from '../utils/api';
import useSection from '../hooks/useSection';

const COLORS = {
  background: '#F7F9F5',
  card: '#FFFFFF',
  green: '#1F3D2E',
  greenSoft: '#2D6A4F',
  sage: '#EAF1E6',
  text: '#26352D',
  muted: '#6B7A6F',
  border: '#E5EBE0',
  star: '#2D6A4F',
};

const getInitials = (name = 'Happy Customer') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

const Testimonials = () => {
  const section = useSection('testimonials');
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.08,
  });

  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  // Fetch testimonials
  useEffect(() => {
    let active = true;

    const fetchTestimonials = async () => {
      try {
        const response = await api('/testimonials');

        const rows = Array.isArray(response)
          ? response
          : Array.isArray(response?.testimonials)
            ? response.testimonials
            : Array.isArray(response?.data)
              ? response.data
              : Array.isArray(response?.data?.testimonials)
                ? response.data.testimonials
                : [];

        const result = rows
          .filter((item) => Number(item.is_active ?? 1) === 1)
          .map((item) => ({
            ...item,
            image: item.image ? mediaUrl(item.image) || '' : '',
            rating: Math.max(
              0,
              Math.min(5, Number(item.rating) || 5)
            ),
          }));

        if (active) setTestimonials(result);
      } catch (error) {
        console.error('Testimonials API error:', error);
        if (active) setTestimonials([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTestimonials();

    return () => {
      active = false;
    };
  }, []);

  // Responsive cards
  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };

    updateCount();

    window.addEventListener('resize', updateCount);

    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const maxIndex = Math.max(
    0,
    testimonials.length - visibleCount
  );

  useEffect(() => {
    setCurrent((previous) => Math.min(previous, maxIndex));
  }, [maxIndex]);

  // Auto slide
  useEffect(() => {
    if (!isInView || isPaused || maxIndex === 0) return;

    const timer = window.setInterval(() => {
      setCurrent((previous) =>
        previous >= maxIndex ? 0 : previous + 1
      );
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isInView, isPaused, maxIndex]);

  const eyebrow =
    section.eyebrow || 'A little love from our community';

  const title =
    section.title || 'Loved by plant parents.';

  const description =
    section.description ||
    'Real people, real homes, and a little more green in everyday life. See why our community loves growing with Cityscape Greenery.';

  const backgroundColor =
    section.background_color || COLORS.background;

  const headingColor =
    section.heading_color || COLORS.green;

  const descriptionColor =
    section.description_color || COLORS.muted;

  const accentColor =
    section.accent_color || COLORS.greenSoft;

  const visibleTestimonials = testimonials.slice(
    current,
    current + visibleCount
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-[#e8eee7] py-10 sm:py-12 lg:py-14"
      style={{ backgroundColor }}
    >
      {/* Background decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#e8f1e8]/60 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#eaf1e6]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 12 }
          }
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            ease: 'easeOut',
          }}
          className="mb-8 text-center sm:mb-9"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dce9dc] bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur-sm">
            <Leaf className="h-3.5 w-3.5 text-[#2d6a4f]" />

            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#2d6a4f] sm:text-[10px]">
              {eyebrow}
            </span>
          </div>

          <h2
            style={{ color: headingColor }}
            className="text-2xl font-medium tracking-tight sm:text-3xl"
          >
            {title}
          </h2>

          <p
            style={{ color: descriptionColor }}
            className="mx-auto mt-2 max-w-lg text-xs leading-5 sm:text-sm sm:leading-6"
          >
            {description}
          </p>

          <div className="mx-auto mt-4 h-px w-14 bg-gradient-to-r from-transparent via-[#9bb89b] to-transparent" />
        </motion.div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-[#edf0e9] bg-white p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <div
                        key={s}
                        className="h-3 w-3 rounded bg-[#E9EDE5]"
                      />
                    ))}
                  </div>

                  <div className="h-7 w-7 rounded-full bg-[#E9EDE5]" />
                </div>

                <div className="mb-2 h-3 w-full rounded bg-[#E9EDE5]" />
                <div className="mb-2 h-3 w-5/6 rounded bg-[#E9EDE5]" />
                <div className="mb-7 h-3 w-2/3 rounded bg-[#E9EDE5]" />

                <div className="flex items-center gap-3 border-t border-[#eef2ea] pt-4">
                  <div className="h-10 w-10 rounded-full bg-[#E9EDE5]" />

                  <div className="flex-1">
                    <div className="mb-2 h-2.5 w-24 rounded bg-[#E9EDE5]" />
                    <div className="h-2 w-16 rounded bg-[#E9EDE5]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && testimonials.length === 0 && (
          <div className="mx-auto max-w-md rounded-2xl border border-[#edf0e9] bg-white px-6 py-9 text-center shadow-sm">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#eaf1e6] text-[#2d6a4f]">
              <Leaf size={20} strokeWidth={1.5} />
            </div>

            <h3 className="mt-3 text-base font-semibold text-[#253b2e]">
              Your story could grow here.
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-gray-500">
              Customer reviews will appear here once they are published
              from your admin panel.
            </p>
          </div>
        )}

        {/* Testimonials */}
        {!loading && testimonials.length > 0 && (
          <>
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setIsPaused(false);
                }
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${current}-${visibleCount}`}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion
                      ? undefined
                      : { opacity: 0, y: -8 }
                  }
                  transition={{
                    duration: 0.35,
                    ease: 'easeOut',
                  }}
                  // className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
                  className={`grid items-stretch gap-4 ${
  visibleTestimonials.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : visibleTestimonials.length === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
}`}
                >
                  {visibleTestimonials.map((item, index) => (
                    <motion.article
                      key={
                        item.id ??
                        item._id ??
                        `${current}-${index}`
                      }
                      whileHover={
                        reduceMotion ? undefined : { y: -4 }
                      }
                      transition={{ duration: 0.25 }}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e7ede3] bg-white p-5 shadow-[0_3px_15px_rgba(30,60,40,0.04)] transition-all duration-300 hover:border-[#c9ddc9] hover:shadow-[0_12px_28px_rgba(45,106,79,0.09)] sm:p-6"
                    >
                      {/* Decorative quote */}
                      <div className="pointer-events-none absolute -right-2 -top-3 opacity-[0.045]">
                        <Quote
                          size={85}
                          fill={COLORS.green}
                          strokeWidth={1}
                        />
                      </div>

                      {/* Rating */}
                      <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map(
                            (_, starIndex) => (
                              <Star
                                key={starIndex}
                                size={13}
                                strokeWidth={1.5}
                                fill={
                                  starIndex < item.rating
                                    ? COLORS.star
                                    : 'transparent'
                                }
                                color={
                                  starIndex < item.rating
                                    ? COLORS.star
                                    : '#D8DCD4'
                                }
                              />
                            )
                          )}

                          <span className="ml-2 text-[10px] font-semibold text-[#6B7A6F]">
                            {item.rating.toFixed(1)}
                          </span>
                        </div>

                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f6ef] text-[#2d6a4f] transition-colors duration-300 group-hover:bg-[#2d6a4f] group-hover:text-white">
                          <Quote size={15} />
                        </div>
                      </div>

                      {/* Review */}
                      <blockquote className="relative mt-4 flex-1">
                        <p className="text-[13px] leading-[1.8] text-[#525D54]">
                          &ldquo;
                          {item.review ||
                            'A lovely experience with Cityscape Greenery.'}
                          &rdquo;
                        </p>
                      </blockquote>

                      {/* Customer */}
                      <div className="relative mt-5 flex items-center gap-3 border-t border-[#eef2ea] pt-4">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || 'Customer'}
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display =
                                'none';
                            }}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#e8eee7] object-cover"
                          />
                        ) : (
                          <div
                            aria-label={item.name || 'Customer'}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: COLORS.sage,
                              color: COLORS.green,
                            }}
                          >
                            {getInitials(item.name)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-xs font-bold text-[#253b2e]">
                            {item.name || 'Happy Customer'}
                          </h3>

                          {item.location && (
                            <p className="mt-0.5 truncate text-[10px] text-[#858B81]">
                              {item.location}
                            </p>
                          )}

                          {item.product && (
                            <span className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-[#f2f5ef] px-2 py-1 text-[9px] font-medium text-[#426249]">
                              <Leaf size={10} />
                              {item.product}
                            </span>
                          )}
                        </div>

                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f5ef] text-[#2d6a4f] transition-all duration-300 group-hover:bg-[#2d6a4f] group-hover:text-white">
                          <ArrowUpRight size={13} />
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom pagination dots only */}
            {maxIndex > 0 && (
              <div className="mt-6 flex items-center justify-center gap-1.5">
                {Array.from({ length: maxIndex + 1 }).map(
                  (_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrent(index)}
                      aria-label={`Go to testimonial page ${index + 1}`}
                      aria-current={
                        current === index ? 'true' : undefined
                      }
                      className="rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]"
                    >
                      <span
                        className="block h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: current === index ? 22 : 6,
                          backgroundColor:
                            current === index
                              ? accentColor
                              : '#D4D9D0',
                        }}
                      />
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}

        {/* Footer note */}
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 10 }
          }
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            delay: 0.15,
          }}
          className="mt-7 flex items-center justify-center gap-2 text-center"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2d6a4f]" />

          <span className="text-[10px] text-gray-500 sm:text-xs">
            Thoughtfully chosen. Carefully delivered. Happily grown.
          </span>

          <Leaf className="h-3.5 w-3.5 shrink-0 text-[#2d6a4f]" />
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
