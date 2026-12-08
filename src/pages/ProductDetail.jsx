



import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Heart,
  Star,
  ChevronRight,
  Minus,
  Plus,
  Leaf,
  CheckCircle,
  Package,
  MessageCircle,
} from 'lucide-react';

import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useSiteSettings } from '../hooks/useSiteSettings';
import ProductReviews from '../components/ProductReviews';

const parseArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getCategoryName = (category) => {
  if (category && typeof category === 'object') {
    return category.name || category.slug || '';
  }

  return category || '';
};

const getCategoryPath = (category) => {
  if (!category) return '/categories';

  if (typeof category === 'object') {
    const value = category.slug || category.name || category.id;
    return value
      ? `/category/${encodeURIComponent(value)}`
      : '/categories';
  }

  return `/category/${encodeURIComponent(category)}`;
};

const formatPrice = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });

const DetailCard = ({ title, children, icon: Icon }) => (
  <div className="rounded-xl border border-[#e7ece4] bg-white p-4 transition hover:border-[#cbdcca]">
    <div className="mb-2 flex items-center gap-2">
      {Icon && (
        <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#edf4eb] text-[#2d6a4f]">
          <Icon size={14} />
        </div>
      )}
      <h3 className="text-[12px] font-extrabold text-[#1a3c2e]">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { products = [], loading } = useProducts();
  const settings = useSiteSettings() || {};

  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  // Product images
  const thumbnails = useMemo(() => {
    if (!product) return [];

    const images = [
      ...(Array.isArray(product.images)
        ? product.images
        : parseArray(product.images)),
      product.img,
    ].filter(Boolean);

    return [...new Set(images)];
  }, [product]);

  // Product colors
  const colors = useMemo(() => {
    if (!product) return [];

    const rawColors = parseArray(
      product.colors || product.color_options
    );

    return rawColors
      .map((color) => {
        if (typeof color === 'string') {
          const [name, hex] = color.split(':');

          return {
            name: (name || hex || color).trim(),
            hex: (hex || name || '').trim(),
          };
        }

        if (color && typeof color === 'object') {
          return {
            name: color.name || color.label || color.hex || '',
            hex: color.hex || color.value || '',
          };
        }

        return null;
      })
      .filter((color) => color && color.hex);
  }, [product]);

  // Product sizes
  const sizes = useMemo(() => {
    if (!product) return [];

    return parseArray(
      product.sizes || product.size_options
    )
      .map((size) => {
        if (
          typeof size === 'string' ||
          typeof size === 'number'
        ) {
          return String(size);
        }

        return (
          size?.name ||
          size?.label ||
          size?.value ||
          ''
        );
      })
      .filter(Boolean);
  }, [product]);

  const activeColor =
    colors.find(
      (color) =>
        String(color.hex).toLowerCase() ===
        String(selectedColor).toLowerCase()
    ) || null;

  // Stock
  const stock = Math.max(
    0,
    Number(product?.stock_quantity) || 0
  );

  const isOutOfStock = stock <= 0;

  const favorited = product
    ? isFavorite(product.id)
    : false;

  // Price
  const oldPrice = Number(
    product?.oldPrice ?? product?.old_price
  ) || 0;

  const price = Number(product?.price) || 0;

  const hasDiscount =
    oldPrice > price && price > 0;

  // Rating
  const rating = Number(product?.rating);

  const reviewCount = Number(
    product?.reviews ?? product?.review_count
  );

  const hasRating =
    Number.isFinite(rating) && rating > 0;

  const hasReviews =
    Number.isFinite(reviewCount) && reviewCount >= 0;

  // Related products
  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const currentCategory = getCategoryName(
      product.category
    ).toLowerCase();

    return products
      .filter((item) => {
        if (String(item.id) === String(product.id)) {
          return false;
        }

        const itemCategory = getCategoryName(
          item.category
        ).toLowerCase();

        return currentCategory
          ? itemCategory === currentCategory
          : true;
      })
      .slice(0, 4);
  }, [products, product]);

  // Reset when product changes
  useEffect(() => {
    setQty(1);
    setSelectedImage(0);
    setSelectedColor('');
    setSelectedSize('');
    setAddedToCart(false);
  }, [id]);

  // Keep quantity within available stock
  useEffect(() => {
    if (stock > 0) {
      setQty((current) =>
        Math.max(1, Math.min(current, stock))
      );
    }
  }, [stock]);

  // Cart product
  const getCartProduct = () => ({
    ...product,
    selectedSize: selectedSize || '',
    selectedColor: activeColor?.hex || '',
    colorName: activeColor?.name || '',
  });

  // Add to cart
  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;

    addToCart(getCartProduct(), qty);

    setAddedToCart(true);

    window.setTimeout(() => {
      setAddedToCart(false);
    }, 1800);
  };

  // Buy now
  const handleBuyNow = () => {
    if (!product || isOutOfStock) return;

    addToCart(getCartProduct(), qty);
    navigate('/cart');
  };

  // Loading
  if (loading) {
    return (
      <div className="grid min-h-[55vh] place-items-center bg-[#fcfbf7]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#dce8dc] border-t-[#2d6a4f]" />

          <p className="text-sm font-medium text-[#526457]">
            Loading product...
          </p>
        </div>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="grid min-h-[55vh] place-items-center bg-[#fcfbf7] px-5">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#edf4eb]">
            <Package className="h-6 w-6 text-[#2d6a4f]" />
          </div>

          <h1 className="font-serif text-2xl font-semibold text-[#1a3c2e]">
            Product not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            This product may have been removed or is no longer available.
          </p>

          <Link
            to="/"
            className="mt-5 inline-flex rounded-full bg-[#1a3c2e] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d6a4f]"
          >
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = getCategoryName(product.category);

  const whatsappNumber = String(
    settings.whatsapp_number || ''
  ).replace(/\D/g, '');

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hi, I want to know more about ${product.name}`
      )}`
    : '';

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#fcfbf7] font-['Manrope',sans-serif] text-[#26372d]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 md:py-7 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
          <Link
            to="/"
            className="transition hover:text-[#2d6a4f]"
          >
            Home
          </Link>

          <ChevronRight className="h-3 w-3" />

          {categoryName && (
            <>
              <Link
                to={getCategoryPath(product.category)}
                className="max-w-[150px] truncate capitalize transition hover:text-[#2d6a4f]"
              >
                {categoryName}
              </Link>

              <ChevronRight className="h-3 w-3" />
            </>
          )}

          <span className="max-w-[180px] truncate font-semibold text-[#1a3c2e]">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-7 md:gap-9 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)] lg:gap-10">

          {/* LEFT: Product gallery */}
          <section className="min-w-0 lg:sticky lg:top-16">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-3">

              {/* Thumbnails */}
              {thumbnails.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 sm:w-[64px] sm:shrink-0 sm:flex-col sm:overflow-visible">
                  {thumbnails.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`h-[58px] w-[58px] shrink-0 overflow-hidden rounded-xl border transition sm:h-[62px] sm:w-[62px] ${
                        selectedImage === index
                          ? 'border-[#2d6a4f] ring-2 ring-[#2d6a4f]/10'
                          : 'border-[#e7ebe4] hover:border-[#9ab89d]'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} view ${index + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main image */}
              <div className="group relative min-w-0 flex-1 overflow-hidden rounded-[20px] border border-[#edf0e9] bg-[#f1f3ed] sm:rounded-[24px]">
                <div className="aspect-square w-full max-h-[570px]">
                  {thumbnails.length > 0 ? (
                    <motion.img
                      key={
                        thumbnails[
                          Math.min(
                            selectedImage,
                            thumbnails.length - 1
                          )
                        ]
                      }
                      initial={{ opacity: 0.65, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      src={
                        thumbnails[
                          Math.min(
                            selectedImage,
                            thumbnails.length - 1
                          )
                        ]
                      }
                      alt={product.name}
                      className="h-full w-full object-contain p-3 transition-transform duration-700 group-hover:scale-[1.025] sm:p-5"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-[#7b9a7d]">
                      <Leaf className="h-10 w-10" strokeWidth={1.2} />
                      <span className="text-xs">
                        No product image available
                      </span>
                    </div>
                  )}
                </div>

                {product.tag && (
                  <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#1a3c2e] shadow-sm backdrop-blur">
                    {product.tag}
                  </span>
                )}

                {/* Favorite only - share removed */}
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  aria-label={
                    favorited
                      ? 'Remove from favorites'
                      : 'Add to favorites'
                  }
                  className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-sm backdrop-blur transition sm:h-10 sm:w-10 ${
                    favorited
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/90 text-[#44564a] hover:text-rose-500'
                  }`}
                >
                  <Heart
                    className={`h-[17px] w-[17px] ${
                      favorited ? 'fill-current' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT: Product information - normal page scroll */}
          <section className="min-w-0">

            {/* Category */}
            {categoryName && (
              <Link
                to={getCategoryPath(product.category)}
                className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#477653] transition hover:text-[#1a3c2e]"
              >
                <Leaf className="h-3.5 w-3.5" />
                {categoryName}
              </Link>
            )}

            {/* Product name */}
            <h1 className="mt-2 font-serif text-[25px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#1a3c2e] sm:text-[30px] md:text-[32px]">
              {product.name}
            </h1>

            {/* Rating */}
            {/* {(hasRating || hasReviews) && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                {hasRating && (
                  <span className="flex items-center gap-1 rounded-md bg-[#f5f1e5] px-2 py-1 font-bold text-[#755d25]">
                    <Star className="h-3 w-3 fill-current" />
                    {rating.toFixed(1)}
                  </span>
                )}

                {hasReviews && (
                  <span>
                    {reviewCount.toLocaleString('en-IN')}{' '}
                    {reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                )}
              </div>
            )} */}

            {/* Price */}
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-[#e8ece5] pb-4">
              <span className="text-[24px] font-extrabold tracking-tight text-[#1a3c2e] sm:text-[27px]">
                ₹{formatPrice(price)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    ₹{formatPrice(oldPrice)}
                  </span>

                  <span className="text-[10px] font-bold text-[#367448]">
                    {Math.round(
                      ((oldPrice - price) / oldPrice) * 100
                    )}% off
                  </span>
                </>
              )}
            </div>

            {/* Stock status */}
            <div className="mt-4 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  isOutOfStock
                    ? 'bg-rose-500'
                    : 'bg-emerald-500'
                }`}
              />

              <span
                className={`text-[11px] font-semibold ${
                  isOutOfStock
                    ? 'text-rose-600'
                    : 'text-emerald-700'
                }`}
              >
                {isOutOfStock
                  ? 'Currently unavailable'
                  : stock <= 5
                    ? 'Low stock'
                    : 'In stock'}
              </span>
            </div>

            {/* Size options */}
            {sizes.length > 0 && (
              <div className="mt-5">
                <h2 className="mb-3 text-[12px] font-bold text-[#26372d]">
                  Size
                  {selectedSize && (
                    <span className="ml-2 font-medium text-[#53835b]">
                      {selectedSize}
                    </span>
                  )}
                </h2>

                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border px-4 py-2 text-[11px] font-semibold transition ${
                        selectedSize === size
                          ? 'border-[#2d6a4f] bg-[#edf4eb] text-[#1a3c2e]'
                          : 'border-[#e0e7de] bg-white text-[#68736a] hover:border-[#8eae91]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color options */}
            {colors.length > 0 && (
              <div className="mt-5">
                <h2 className="mb-3 text-[12px] font-bold text-[#26372d]">
                  Colour
                  {activeColor?.name && (
                    <span className="ml-2 font-medium text-[#53835b]">
                      {activeColor.name}
                    </span>
                  )}
                </h2>

                <div className="flex flex-wrap gap-3">
                  {colors.map((color, index) => (
                    <button
                      key={`${color.hex}-${index}`}
                      type="button"
                      onClick={() => setSelectedColor(color.hex)}
                      aria-label={
                        color.name || `Colour ${index + 1}`
                      }
                      aria-pressed={selectedColor === color.hex}
                      title={color.name}
                      className={`grid h-8 w-8 place-items-center rounded-full transition ${
                        selectedColor === color.hex
                          ? 'ring-2 ring-[#2d6a4f] ring-offset-2'
                          : 'ring-1 ring-black/10 hover:ring-[#8eae91]'
                      }`}
                      style={{
                        backgroundColor: color.hex,
                      }}
                    >
                      {selectedColor === color.hex && (
                        <CheckCircle className="h-4 w-4 text-white drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[12px] font-bold text-[#26372d]">
                  Quantity
                </h2>

                {!isOutOfStock && (
                  <span className="text-[10px] text-[#879187]">
                    {stock} available
                  </span>
                )}
              </div>

              <div className="flex h-11 w-[132px] items-center justify-between rounded-xl border border-[#e0e7de] bg-white px-1">
                <button
                  type="button"
                  onClick={() =>
                    setQty((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  disabled={qty <= 1 || isOutOfStock}
                  aria-label="Decrease quantity"
                  className="grid h-9 w-9 place-items-center rounded-lg text-[#536257] transition hover:bg-[#edf4eb] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="min-w-8 text-center text-[13px] font-bold text-[#1a3c2e]">
                  {qty}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQty((current) =>
                      Math.min(stock, current + 1)
                    )
                  }
                  disabled={qty >= stock || isOutOfStock}
                  aria-label="Increase quantity"
                  className="grid h-9 w-9 place-items-center rounded-lg text-[#536257] transition hover:bg-[#edf4eb] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Total price */}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f0f5ed] px-4 py-3">
              <span className="text-[11px] font-semibold text-[#68736a]">
                Total amount
              </span>

              <span className="text-[15px] font-extrabold text-[#1a3c2e]">
                ₹{formatPrice(price * qty)}
              </span>
            </div>

            {/* Add to cart */}
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-[12px] font-extrabold transition disabled:cursor-not-allowed disabled:bg-gray-300 ${
                addedToCart
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#1a3c2e] text-white shadow-sm hover:bg-[#2d6a4f] hover:shadow-md'
              }`}
            >
              {addedToCart ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Added to cart
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  Add to cart
                </>
              )}
            </motion.button>

            {/* Buy now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="mt-3 flex h-11 w-full items-center justify-center rounded-xl border border-[#1a3c2e] text-[12px] font-extrabold text-[#1a3c2e] transition hover:bg-[#1a3c2e] hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400"
            >
              Buy now
            </button>

            {/* WhatsApp */}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d7e5d5] bg-[#f2f7f0] px-4 py-3 text-[11px] font-bold text-[#28633b] transition hover:bg-[#e8f2e5]"
              >
                <MessageCircle className="h-4 w-4" />
                Ask about this product
              </a>
            )}

            {/* ABOUT PRODUCT - after purchase controls */}
            {product.desc && (
              <div className="mt-4 rounded-2xl border border-[#e7ece4] bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#edf4eb] text-[#2d6a4f]">
                    <Leaf size={16} />
                  </div>

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#53835b]">
                      Know your plant
                    </p>

                    <h2 className="text-[13px] font-extrabold text-[#1a3c2e]">
                      About This Product
                    </h2>
                  </div>
                </div>

                <p className="whitespace-pre-line text-[11px] leading-[1.9] text-[#68736a]">
                  {product.desc}
                </p>
              </div>
            )}

            {/* Product features */}
            {product.features && (
              <div className="mt-3">
                <DetailCard
                  title="Product Features"
                  icon={CheckCircle}
                >
                  <ul className="space-y-2">
                    {String(product.features)
                      .split(/\r?\n/)
                      .map((item) => item.trim())
                      .filter(Boolean)
                      .map((item, index) => (
                        <li
                          key={`${item}-${index}`}
                          className="flex gap-2 text-[11px] leading-5 text-[#68736a]"
                        >
                          <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#53835b]" />
                          {item}
                        </li>
                      ))}
                  </ul>
                </DetailCard>
              </div>
            )}

            {/* Benefits */}
            {product.benefits && (
              <div className="mt-3">
                <DetailCard
                  title="Benefits"
                  icon={Leaf}
                >
                  <p className="whitespace-pre-line text-[11px] leading-6 text-[#68736a]">
                    {product.benefits}
                  </p>
                </DetailCard>
              </div>
            )}

            {/* How to use */}
            {product.how_to_use && (
              <div className="mt-3">
                <DetailCard
                  title="How to Use & Care"
                  icon={CheckCircle}
                >
                  <p className="whitespace-pre-line text-[11px] leading-6 text-[#68736a]">
                    {product.how_to_use}
                  </p>
                </DetailCard>
              </div>
            )}
          </section>
        </div>

        <ProductReviews productId={product.id} />

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 border-t border-[#e8ece5] pt-8 sm:mt-16 sm:pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#53835b]">
                  More to explore
                </p>

                <h2 className="mt-2 font-serif text-[23px] font-semibold tracking-tight text-[#1a3c2e] sm:text-[27px]">
                  Similar products
                </h2>
              </div>

              {product.category && (
                <Link
                  to={getCategoryPath(product.category)}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#2d6a4f] transition hover:text-[#1a3c2e]"
                >
                  View collection
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {relatedProducts.map((item) => {
                const image =
                  item.img ||
                  parseArray(item.images)[0];

                return (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="group min-w-0 overflow-hidden rounded-2xl border border-[#e8ece5] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#cbdcca] hover:shadow-[0_12px_30px_rgba(26,60,46,0.08)]"
                  >
                    <div className="relative aspect-[4/4.2] overflow-hidden bg-[#f1f3ed]">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-[#7b9a7d]">
                          <Leaf className="h-7 w-7" />
                        </div>
                      )}
                    </div>

                    <div className="p-3 sm:p-4">
                      <h3 className="line-clamp-2 text-[11px] font-bold leading-5 text-[#26372d] transition group-hover:text-[#2d6a4f] sm:text-[12px]">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-[13px] font-extrabold text-[#1a3c2e]">
                        ₹{formatPrice(item.price)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ProductDetail;

