


import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Leaf, X, ChevronRight } from 'lucide-react';

import useSection from '../hooks/useSection';
import { useProducts } from '../context/ProductsContext';
import { api, mediaUrl } from '../utils/api';

const categoryArt = {
  Indoor:
    'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&q=80&w=600&h=750',

  Outdoor:
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=600&h=750',

  Planters:
    'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&q=80&w=600&h=750',

  Hanging:
    'https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&q=80&w=600&h=750',

  Cocopeat:
    'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&q=80&w=600&h=750',

  Supplies:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=600&h=750',
};

const fallbackArt = Object.values(categoryArt)[0];

const CategorySection = () => {
  const section = useSection('category_section');
  const { products } = useProducts();

  const [backendCategories, setBackendCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch categories from backend
  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        const rows = await api('/categories');

        if (!cancelled) {
          setBackendCategories(Array.isArray(rows) ? rows : []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load categories:', error);
          setBackendCategories([]);
        }
      }
    };

    fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // Prepare categories and product counts
  const categories = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];

    const source = backendCategories.length
      ? backendCategories
      : [
          ...new Set(
            safeProducts
              .map((product) => String(product.category || '').trim())
              .filter(Boolean)
          ),
        ].map((name) => ({
          name,
          slug: name,
          image: '',
          description: '',
        }));

    return source.map((cat) => {
      const count = safeProducts.filter(
        (product) =>
          String(product.category || '').toLowerCase() ===
          String(cat.name || '').toLowerCase()
      ).length;

      return {
        ...cat,
        slug: cat.slug || cat.name,
        img:
          mediaUrl(cat.image) ||
          categoryArt[cat.name] ||
          fallbackArt,
        count,
      };
    });
  }, [backendCategories, products]);

  // Homepage always displays only 3 categories
  const featuredCategories = categories.slice(0, 3);

  const hasMore = categories.length > 3;

  const heading = section?.title || 'Shop by Category';
  const eyebrow = section?.eyebrow || 'Explore Collections';
  const description = section?.description;

  return (
    <section
      id="categories"
      className="bg-[#fcfbf7] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">

          <div className="max-w-2xl">

            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#52745e]">
              <Leaf size={15} />
              {eyebrow}
            </div>

            <h2
              style={section?.color ? { color: section.color } : undefined}
              className="font-serif text-3xl font-semibold leading-tight text-[#193b2b] sm:text-4xl lg:text-5xl"
            >
              {heading}
            </h2>

            {description && (
              <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
                {description}
              </p>
            )}

          </div>

          {hasMore && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#193b2b] transition-all hover:gap-3"
            >
              View All Categories

              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#193b2b]/15 transition-colors hover:bg-[#193b2b] hover:text-white">
                <ArrowUpRight size={17} />
              </span>
            </button>
          )}

        </div>

        {/* Featured Categories - Only 3 */}
        {featuredCategories.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">

            {featuredCategories.map((cat, index) => (
              <Link
                key={cat.slug || index}
                to={`/category/${encodeURIComponent(cat.slug)}`}
                className="group relative block overflow-hidden rounded-2xl bg-gray-100 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* Image */}
                {/* <div className="relative aspect-[5/4] overflow-hidden sm:aspect-[4/5] lg:aspect-[5/4]">

                  <img
                    src={cat.img}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                 
                  <span className="absolute left-5 top-5 text-xs font-semibold tracking-[0.2em] text-white/80">
                    0{index + 1}
                  </span>

                  
                  <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-sm transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#193b2b]">
                    <ArrowUpRight size={19} />
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">

                    <h3 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                      {cat.name}
                    </h3>

                    {cat.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-white/75">
                        {cat.description}
                      </p>
                    )}

                    <div className="mt-3 flex items-center gap-2 text-xs font-medium text-white/80">
                      <span>{cat.count} Products</span>
                      <span className="h-1 w-1 rounded-full bg-white/60" />
                      <span className="transition-all duration-300 group-hover:translate-x-1">
                        Explore Collection
                      </span>
                    </div>

                  </div>
                </div> */}
                {/* Image - 1:1 Square Ratio */}
<div className="relative aspect-square w-full overflow-hidden">
  <img
    src={cat.img}
    alt={cat.name}
    loading="lazy"
    decoding="async"
    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
  />

  {/* Overlay */}
  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

  {/* Number */}
  <span className="absolute left-5 top-5 text-xs font-semibold tracking-[0.2em] text-white">
    0{index + 1}
  </span>

  {/* Arrow */}
  <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-sm transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#193b2b]">
    <ArrowUpRight size={19} />
  </span>

  {/* Content */}
  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
    <h3 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
      {cat.name}
    </h3>

    {cat.description && (
      <p className="mt-1 line-clamp-2 text-sm text-white/75">
        {cat.description}
      </p>
    )}

    <div className="mt-3 flex items-center gap-2 text-xs font-medium text-white/80">
      <span>{cat.count} Products</span>
      <span className="h-1 w-1 rounded-full bg-white/60" />
      <span className="transition-all duration-300 group-hover:translate-x-1">
        Explore Collection
      </span>
    </div>
  </div>
</div>
              </Link>
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#193b2b]/20 py-16 text-center">
            <Leaf className="mx-auto mb-3 text-[#52745e]" size={30} />
            <p className="text-sm text-gray-500">
              Categories will appear here soon.
            </p>
          </div>
        )}

      </div>

      {/* All Categories Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setIsModalOpen(false)}
        >

          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#fcfbf7] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-7">

              <div>
                <span className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#52745e]">
                  <Leaf size={13} />
                  Our Collections
                </span>

                <h3 className="font-serif text-2xl font-semibold text-[#193b2b] sm:text-3xl">
                  All Categories
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Explore all {categories.length} categories
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close categories"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-[#193b2b] hover:text-white"
              >
                <X size={19} />
              </button>

            </div>

            {/* Modal Categories */}
            <div className="overflow-y-auto p-4 sm:p-7">

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">

                {categories.map((cat, index) => (
                  <Link
                    key={cat.slug || index}
                    to={`/category/${encodeURIComponent(cat.slug)}`}
                    onClick={() => setIsModalOpen(false)}
                    className="group"
                  >

                    <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100 sm:rounded-2xl">

                      <img
                        src={cat.img}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                      <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">

                        <h4 className="font-serif text-base font-semibold text-white sm:text-lg">
                          {cat.name}
                        </h4>

                        <p className="mt-1 text-[10px] text-white/75 sm:text-xs">
                          {cat.count} Products
                        </p>

                      </div>
                    </div>

                  </Link>
                ))}

              </div>

            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-200 bg-white px-5 py-3 text-center">
              <p className="text-xs text-gray-500">
                Discover something green for every space.
              </p>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};

export default CategorySection;

