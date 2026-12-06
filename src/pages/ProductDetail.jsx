// import React, { useState, useMemo, useEffect } from 'react';
// import { useParams, Link, useNavigate } from 'react-router-dom';
// import {
//   motion,
//   AnimatePresence,
//   useReducedMotion
// } from 'framer-motion';

// import {
//   ShoppingCart,
//   Heart,
//   Star,
//   Truck,
//   RotateCcw,
//   ShieldCheck,
//   ChevronRight,
//   Minus,
//   Plus,
//   Share2,
//   Leaf,
//   CheckCircle,
//   Tag,
//   Sparkles,
//   PackageCheck,
//   ArrowLeft,
//   MessageCircle,
//   Copy,
//   BadgeCheck
// } from 'lucide-react';

// import { useProducts } from '../context/ProductsContext';
// import { useCart } from '../context/CartContext';
// import { useFavorites } from '../context/FavoritesContext';
// import { useSiteSettings } from '../hooks/useSiteSettings';

// const ProductDetail = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const { products = [], loading } = useProducts();
//   const settings = useSiteSettings();

//   const { addToCart } = useCart();
//   const { toggleFavorite, isFavorite } = useFavorites();

//   const reduceMotion = useReducedMotion();

//   const [qty, setQty] = useState(1);
//   const [selectedSize, setSelectedSize] = useState('');
//   const [selectedColor, setSelectedColor] = useState('');
//   const [selectedImage, setSelectedImage] = useState(0);
//   const [addedToCart, setAddedToCart] = useState(false);
//   const [shareMessage, setShareMessage] = useState(false);

//   // Product
//   const product = products.find(
//     (item) => String(item.id) === String(id)
//   );

//   const favorited = product ? isFavorite(product.id) : false;

//   // Product images
//   const thumbnails = useMemo(() => {
//     if (!product) return [];

//     const images = Array.isArray(product.images)
//       ? product.images
//       : [];

//     return (images.length ? images : [product.img]).filter(Boolean);
//   }, [product]);

//   // Colors
//   const colors = useMemo(() => {
//     if (!product) return [];

//     return Array.isArray(product.colors)
//       ? product.colors
//       : [];
//   }, [product]);

//   const activeColor = useMemo(() => {
//     return (
//       colors.find(
//         (color) =>
//           String(color.hex).toLowerCase() ===
//           String(selectedColor).toLowerCase()
//       ) || colors[0]
//     );
//   }, [colors, selectedColor]);

//   // Sizes
//   const sizes = useMemo(() => {
//     if (!product) return [];

//     if (Array.isArray(product.sizes) && product.sizes.length) {
//       return product.sizes
//         .map((size) =>
//           typeof size === 'object'
//             ? size.label || size.name || size.value
//             : size
//         )
//         .filter(Boolean)
//         .map(String);
//     }

//     if (typeof product.size === 'string' && product.size.trim()) {
//       return product.size
//         .split(',')
//         .map((size) => size.trim())
//         .filter(Boolean);
//     }

//     if (typeof product.sizes === 'string' && product.sizes.trim()) {
//       try {
//         const parsed = JSON.parse(product.sizes);

//         if (Array.isArray(parsed)) {
//           return parsed
//             .map((size) =>
//               typeof size === 'object'
//                 ? size.label || size.name || size.value
//                 : size
//             )
//             .filter(Boolean)
//             .map(String);
//         }
//       } catch {
//         return product.sizes
//           .split(',')
//           .map((size) => size.trim())
//           .filter(Boolean);
//       }
//     }

//     return [];
//   }, [product]);

//   useEffect(() => {
//     if (sizes.length && !sizes.includes(selectedSize)) {
//       setSelectedSize(sizes[0]);
//     }
//   }, [sizes, selectedSize]);

//   // Reset on product change
//   useEffect(() => {
//     setSelectedImage(0);
//     setQty(1);
//     setSelectedSize('');
//     setSelectedColor('');
//     setAddedToCart(false);
//   }, [id]);

//   // Price and stock
//   const currency = settings?.currency || '₹';

//   const oldPrice =
//     product?.oldPrice ||
//     product?.original_price ||
//     product?.originalPrice ||
//     null;

//   const currentPrice = Number(product?.price) || 0;
//   const previousPrice = Number(oldPrice) || 0;

//   const saveAmount =
//     previousPrice > currentPrice
//       ? previousPrice - currentPrice
//       : 0;

//   const discountPercent =
//     previousPrice > currentPrice
//       ? Math.round((saveAmount / previousPrice) * 100)
//       : 0;

//   const stockQuantity = Number(product?.stock_quantity ?? 0);
//   const inStock = stockQuantity > 0;
//   const maximumQty = Math.max(1, stockQuantity);

//   // Category
//   const categoryName =
//     typeof product?.category === 'object'
//       ? product.category?.name || product.category?.slug || 'Plants'
//       : product?.category || 'Plants';

//   const categorySlug =
//     typeof product?.category === 'object'
//       ? product.category?.slug || product.category?.name || 'Plants'
//       : product?.category || 'Plants';

//   // Cart product
//   const getCartProduct = () => ({
//     ...product,
//     selectedColor: activeColor?.hex || '',
//     colorName: activeColor?.name || '',
//     selectedSize: selectedSize || ''
//   });

//   // Add to cart
//   const handleAddToCart = () => {
//     if (!inStock) return;

//     addToCart(getCartProduct(), qty);
//     setAddedToCart(true);

//     window.setTimeout(() => {
//       setAddedToCart(false);
//     }, 2200);
//   };

//   // Buy now
//   const handleBuyNow = () => {
//     if (!inStock) return;

//     addToCart(getCartProduct(), qty);
//     navigate('/cart');
//   };

//   // Share
//   const handleShare = async () => {
//     const url = window.location.href;

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: product.name,
//           text: `Check out ${product.name}`,
//           url
//         });
//       } catch {
//         // User cancelled share
//       }
//     } else {
//       try {
//         await navigator.clipboard.writeText(url);
//         setShareMessage(true);

//         window.setTimeout(() => {
//           setShareMessage(false);
//         }, 2000);
//       } catch {
//         // Clipboard unavailable
//       }
//     }
//   };

//   // Related products
//   const related = useMemo(() => {
//     if (!product) return [];

//     return products
//       .filter((item) => String(item.id) !== String(product.id))
//       .sort((a, b) => {
//         const aCategory =
//           typeof a.category === 'object'
//             ? a.category?.name
//             : a.category;

//         const bCategory =
//           typeof b.category === 'object'
//             ? b.category?.name
//             : b.category;

//         const aMatch =
//           String(aCategory || '').toLowerCase() ===
//           String(categoryName).toLowerCase();

//         const bMatch =
//           String(bCategory || '').toLowerCase() ===
//           String(categoryName).toLowerCase();

//         return Number(bMatch) - Number(aMatch);
//       })
//       .slice(0, 4);
//   }, [products, product, categoryName]);

//   // Loading
//   if (loading) {
//     return (
//       <div className="min-h-[70vh] grid place-items-center bg-[#fcfbf7]">
//         <div className="text-center">
//           <motion.div
//             animate={reduceMotion ? {} : { rotate: 360 }}
//             transition={{
//               duration: 1.5,
//               repeat: Infinity,
//               ease: 'linear'
//             }}
//             className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#eaf2e9]"
//           >
//             <Leaf className="h-8 w-8 text-[#2d6a4f]" />
//           </motion.div>

//           <p className="text-sm font-semibold text-[#526457]">
//             Preparing your product...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Not found
//   if (!product) {
//     return (
//       <div className="min-h-[70vh] grid place-items-center bg-[#fcfbf7] px-5">
//         <div className="max-w-sm text-center">
//           <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-3xl bg-[#eaf2e9]">
//             <PackageCheck className="h-9 w-9 text-[#2d6a4f]" />
//           </div>

//           <h2 className="font-serif text-3xl font-semibold text-[#1a3c2e]">
//             Product not found
//           </h2>

//           <p className="mt-3 text-sm leading-6 text-[#1a3c2e]/60">
//             This product may have been removed or the link may be incorrect.
//           </p>

//           <Link
//             to="/"
//             className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1a3c2e] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2d6a4f]"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             Back to shop
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const currentImage = thumbnails[selectedImage] || product.img || '';

//   // Trust items
//   const trustItems = [
//     {
//       icon: Truck,
//       title: settings?.shipping_title || 'Careful Delivery',
//       description: settings?.shipping_note || 'Delivered with care'
//     },
//     {
//       icon: RotateCcw,
//       title: settings?.returns_title || 'Easy Returns',
//       description: settings?.returns_note || 'Simple return process'
//     },
//     {
//       icon: ShieldCheck,
//       title: settings?.payment_title || 'Secure Payment',
//       description: settings?.payment_note || 'Safe checkout'
//     }
//   ];

//   return (
//     <div className="min-h-screen overflow-hidden bg-[#fcfbf7] pb-24 text-[#1a3c2e] lg:pb-0">

//       {/* Breadcrumb */}
//       <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-10 lg:pt-8">
//         <nav className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#1a3c2e]/45 sm:text-xs">
//           <Link to="/" className="transition hover:text-[#2d6a4f]">
//             Home
//           </Link>

//           <ChevronRight className="h-3 w-3" />

//           <Link
//             to={`/category/${encodeURIComponent(categorySlug)}`}
//             className="transition hover:text-[#2d6a4f]"
//           >
//             {categoryName}
//           </Link>

//           <ChevronRight className="h-3 w-3" />

//           <span className="max-w-[180px] truncate font-semibold text-[#1a3c2e]">
//             {product.name}
//           </span>
//         </nav>
//       </div>

//       {/* Main Product */}
//       <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-6 sm:px-6 sm:pt-9 lg:px-10 lg:pb-20 lg:pt-10">

//         <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14 xl:gap-20">

//           {/* Product Gallery */}
//           <section className="min-w-0 lg:sticky lg:top-24">

//             {/* Main Image - 1:1 */}
//             <div className="relative overflow-hidden rounded-[26px] border border-[#e7ece4] bg-white shadow-[0_15px_50px_rgba(26,60,46,0.08)] sm:rounded-[32px]">

//               <div className="relative aspect-square w-full overflow-hidden bg-[#edf0e9]">

//                 {currentImage ? (
//                   <AnimatePresence mode="wait">
//                     <motion.img
//                       key={currentImage}
//                       src={currentImage}
//                       alt={product.name}
//                       initial={
//                         reduceMotion
//                           ? false
//                           : { opacity: 0, scale: 1.035 }
//                       }
//                       animate={{
//                         opacity: 1,
//                         scale: 1
//                       }}
//                       exit={{ opacity: 0 }}
//                       transition={{ duration: 0.3 }}
//                       className="absolute inset-0 h-full w-full object-cover"
//                     />
//                   </AnimatePresence>
//                 ) : (
//                   <div className="grid h-full place-items-center">
//                     <Leaf className="h-16 w-16 text-[#2d6a4f]/30" />
//                   </div>
//                 )}

//                 <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/[0.04]" />

//                 {/* Back */}
//                 <button
//                   type="button"
//                   onClick={() => navigate(-1)}
//                   aria-label="Go back"
//                   className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-white/90 text-[#1a3c2e] shadow-lg backdrop-blur-md transition hover:scale-105 sm:left-5 sm:top-5"
//                 >
//                   <ArrowLeft className="h-4 w-4" />
//                 </button>

//                 {/* Product tag */}
//                 {product.tag && (
//                   <span
//                     className={`absolute left-16 top-4 rounded-full px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.15em] shadow-lg backdrop-blur-md sm:left-20 sm:top-5 ${
//                       product.tag === 'Bestseller'
//                         ? 'bg-[#1a3c2e] text-white'
//                         : product.tag === 'New'
//                           ? 'bg-[#2d6a4f] text-white'
//                           : 'bg-white text-[#1a3c2e]'
//                     }`}
//                   >
//                     {product.tag}
//                   </span>
//                 )}

//                 {/* Image actions */}
//                 <div className="absolute right-4 top-4 flex flex-col gap-2 sm:right-5 sm:top-5">
//                   <button
//                     type="button"
//                     onClick={() => toggleFavorite(product)}
//                     aria-label="Toggle favorite"
//                     className={`grid h-10 w-10 place-items-center rounded-full shadow-lg backdrop-blur-md transition hover:scale-105 ${
//                       favorited
//                         ? 'bg-rose-500 text-white'
//                         : 'bg-white/95 text-[#1a3c2e] hover:text-rose-500'
//                     }`}
//                   >
//                     <Heart
//                       className={`h-4 w-4 ${
//                         favorited ? 'fill-current' : ''
//                       }`}
//                     />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={handleShare}
//                     aria-label="Share product"
//                     className="grid h-10 w-10 place-items-center rounded-full bg-white/95 text-[#1a3c2e] shadow-lg backdrop-blur-md transition hover:scale-105 hover:text-[#2d6a4f]"
//                   >
//                     {shareMessage ? (
//                       <CheckCircle className="h-4 w-4" />
//                     ) : (
//                       <Share2 className="h-4 w-4" />
//                     )}
//                   </button>
//                 </div>

//                 {/* Eco badge */}
//                 {product.is_eco && (
//                   <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3.5 py-2 shadow-lg backdrop-blur-md sm:bottom-5 sm:left-5">
//                     <Leaf className="h-3.5 w-3.5 text-[#2d6a4f]" />
//                     <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#1a3c2e]">
//                       Eco Friendly
//                     </span>
//                   </div>
//                 )}

//                 {/* Image counter */}
//                 {thumbnails.length > 1 && (
//                   <div className="absolute bottom-4 right-4 rounded-full bg-[#1a3c2e]/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-md sm:bottom-5 sm:right-5">
//                     {selectedImage + 1} / {thumbnails.length}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Thumbnails */}
//             {thumbnails.length > 1 && (
//               <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
//                 {thumbnails.map((image, index) => (
//                   <button
//                     key={`${image}-${index}`}
//                     type="button"
//                     onClick={() => setSelectedImage(index)}
//                     aria-label={`View image ${index + 1}`}
//                     className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border-2 bg-[#edf0e9] transition sm:h-[86px] sm:w-[86px] ${
//                       selectedImage === index
//                         ? 'border-[#2d6a4f] shadow-md'
//                         : 'border-transparent opacity-70 hover:border-[#a3d9b1] hover:opacity-100'
//                     }`}
//                   >
//                     <img
//                       src={image}
//                       alt={`${product.name} ${index + 1}`}
//                       loading="lazy"
//                       className="h-full w-full object-cover"
//                     />

//                     {selectedImage === index && (
//                       <div className="absolute inset-0 border-2 border-[#2d6a4f]/20" />
//                     )}
//                   </button>
//                 ))}
//               </div>
//             )}

//             <div className="mt-4 hidden items-center justify-center gap-2 text-[11px] text-[#1a3c2e]/45 sm:flex">
//               <Sparkles className="h-3.5 w-3.5 text-[#2d6a4f]" />
//               Beautifully selected for your space
//             </div>
//           </section>

//           {/* Product Information */}
//           <section className="min-w-0">

//             {/* Category */}
//             <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#dce9dc] bg-white px-3.5 py-2 shadow-sm">
//               <Leaf className="h-3.5 w-3.5 text-[#2d6a4f]" />
//               <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#2d6a4f]">
//                 {categoryName} Collection
//               </span>
//             </div>

//             {/* Name */}
//             <h1 className="max-w-2xl font-serif text-[32px] font-semibold leading-[1.12] tracking-tight text-[#1a3c2e] sm:text-4xl lg:text-[48px]">
//               {product.name}
//             </h1>

//             {/* Rating and stock */}
//             <div className="mt-5 flex flex-wrap items-center gap-3">
//               {Number(product.rating) > 0 && (
//                 <div className="flex items-center gap-2">
//                   <div className="flex items-center gap-0.5">
//                     {[1, 2, 3, 4, 5].map((number) => (
//                       <Star
//                         key={number}
//                         className={`h-3.5 w-3.5 ${
//                           number <= Math.floor(Number(product.rating))
//                             ? 'fill-[#d6a84f] text-[#d6a84f]'
//                             : 'text-[#1a3c2e]/15'
//                         }`}
//                       />
//                     ))}
//                   </div>

//                   <span className="text-xs font-bold text-[#1a3c2e]">
//                     {product.rating}
//                   </span>

//                   <span className="text-xs text-[#1a3c2e]/45">
//                     ({product.reviews || 0} reviews)
//                   </span>
//                 </div>
//               )}

//               {Number(product.rating) > 0 && (
//                 <span className="h-4 w-px bg-[#1a3c2e]/15" />
//               )}

//               <span
//                 className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
//                   inStock
//                     ? 'bg-[#eaf4eb] text-[#2d6a4f]'
//                     : 'bg-rose-50 text-rose-600'
//                 }`}
//               >
//                 <span
//                   className={`h-1.5 w-1.5 rounded-full ${
//                     inStock ? 'bg-[#2d6a4f]' : 'bg-rose-500'
//                   }`}
//                 />
//                 {inStock
//                   ? `${stockQuantity} available`
//                   : 'Currently unavailable'}
//               </span>
//             </div>

//             {/* Price */}
//             <div className="mt-7 rounded-2xl border border-[#e6ebe4] bg-white p-5 sm:p-6">
//               <div className="flex flex-wrap items-center gap-3">
//                 <span className="text-3xl font-bold tracking-tight text-[#1a3c2e] sm:text-4xl">
//                   {currency}
//                   {currentPrice.toLocaleString('en-IN')}
//                 </span>

//                 {saveAmount > 0 && (
//                   <>
//                     <span className="text-base text-[#1a3c2e]/40 line-through">
//                       {currency}
//                       {previousPrice.toLocaleString('en-IN')}
//                     </span>

//                     <span className="rounded-full bg-[#eaf4eb] px-3 py-1.5 text-[10px] font-extrabold text-[#2d6a4f]">
//                       Save {currency}
//                       {saveAmount.toLocaleString('en-IN')}
//                     </span>
//                   </>
//                 )}
//               </div>

//               {discountPercent > 0 && (
//                 <p className="mt-2 text-xs font-semibold text-[#2d6a4f]">
//                   You save {discountPercent}% on this product
//                 </p>
//               )}

//               <p className="mt-2 text-[11px] text-[#1a3c2e]/45">
//                 Inclusive of applicable taxes
//               </p>
//             </div>

//             {/* Description */}
//             {product.desc && (
//               <div className="py-6">
//                 <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1a3c2e]/50">
//                   About this product
//                 </h3>

//                 <p className="text-sm leading-7 text-[#526457]">
//                   {product.desc}
//                 </p>
//               </div>
//             )}

//             {/* Features */}
//             {product.features && (
//               <InfoBlock
//                 title="Product features"
//                 content={product.features}
//                 list
//               />
//             )}

//             {/* Benefits */}
//             {product.benefits && (
//               <InfoBlock
//                 title="Benefits"
//                 content={product.benefits}
//                 list
//               />
//             )}

//             {/* How to use */}
//             {product.how_to_use && (
//               <InfoBlock
//                 title="How to use & care"
//                 content={product.how_to_use}
//               />
//             )}

//             {/* WhatsApp */}
//             {settings?.whatsapp_number && (
//               <a
//                 href={`https://wa.me/${String(settings.whatsapp_number).replace(/\D/g, '')}?text=${encodeURIComponent(
//                   `Hi, I want to know more about ${product.name}`
//                 )}`}
//                 target="_blank"
//                 rel="noreferrer"
//                 className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#b8d5c0] bg-[#edf6ee] px-4 py-3.5 text-xs font-bold text-[#22613d] transition hover:border-[#2d6a4f] hover:bg-[#e4f1e5]"
//               >
//                 <MessageCircle className="h-4 w-4" />
//                 Have a question? Chat with us
//               </a>
//             )}

//             {/* Size selector */}
//             {sizes.length > 0 && (
//               <div className="mt-7">
//                 <div className="mb-3 flex items-center justify-between">
//                   <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1a3c2e]/55">
//                     Select size
//                   </h3>

//                   <span className="text-xs font-semibold text-[#2d6a4f]">
//                     {selectedSize}
//                   </span>
//                 </div>

//                 <div className="flex flex-wrap gap-2">
//                   {sizes.map((size) => (
//                     <button
//                       key={size}
//                       type="button"
//                       onClick={() => setSelectedSize(size)}
//                       className={`min-w-[65px] rounded-xl border px-4 py-3 text-xs font-semibold transition ${
//                         selectedSize === size
//                           ? 'border-[#1a3c2e] bg-[#1a3c2e] text-white shadow-md'
//                           : 'border-[#dce5da] bg-white text-[#526457] hover:border-[#2d6a4f] hover:text-[#1a3c2e]'
//                       }`}
//                     >
//                       {size}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Color selector */}
//             {colors.length > 0 && (
//               <div className="mt-7">
//                 <div className="mb-4 flex items-center justify-between">
//                   <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1a3c2e]/55">
//                     Select color
//                   </h3>

//                   <span className="text-xs font-semibold text-[#2d6a4f]">
//                     {activeColor?.name || 'Select color'}
//                   </span>
//                 </div>

//                 <div className="flex flex-wrap gap-4">
//                   {colors.map((color) => {
//                     const isActive =
//                       String(selectedColor || activeColor?.hex) ===
//                       String(color.hex);

//                     return (
//                       <button
//                         key={color.hex}
//                         type="button"
//                         onClick={() => setSelectedColor(color.hex)}
//                         aria-label={color.name}
//                         title={color.name}
//                         className={`relative grid h-9 w-9 place-items-center rounded-full transition ${
//                           isActive
//                             ? 'ring-2 ring-[#1a3c2e] ring-offset-4'
//                             : 'ring-1 ring-black/10 hover:scale-110'
//                         }`}
//                         style={{ backgroundColor: color.hex }}
//                       >
//                         {isActive && (
//                           <CheckCircle className="h-4 w-4 text-white drop-shadow-md" />
//                         )}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             )}

//             {/* Quantity and cart */}
//             <div className="mt-8 border-t border-[#e6ebe4] pt-7">
//               <div className="mb-3 flex items-center justify-between">
//                 <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1a3c2e]/55">
//                   Quantity
//                 </h3>

//                 <span className="text-[10px] text-[#1a3c2e]/45">
//                   {inStock
//                     ? `Maximum ${maximumQty} available`
//                     : 'Out of stock'}
//                 </span>
//               </div>

//               <div className="flex flex-col gap-3 sm:flex-row">
//                 {/* Quantity selector */}
//                 <div className="flex h-[54px] items-center justify-between rounded-xl border border-[#dce5da] bg-white px-2 sm:w-[145px] sm:shrink-0">
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setQty((previous) => Math.max(1, previous - 1))
//                     }
//                     disabled={qty <= 1}
//                     aria-label="Decrease quantity"
//                     className="grid h-10 w-10 place-items-center rounded-lg text-[#1a3c2e] transition hover:bg-[#edf4ed] disabled:cursor-not-allowed disabled:opacity-30"
//                   >
//                     <Minus className="h-4 w-4" />
//                   </button>

//                   <span className="min-w-8 text-center text-sm font-bold tabular-nums text-[#1a3c2e]">
//                     {qty}
//                   </span>

//                   <button
//                     type="button"
//                     onClick={() =>
//                       setQty((previous) =>
//                         Math.min(maximumQty, previous + 1)
//                       )
//                     }
//                     disabled={!inStock || qty >= maximumQty}
//                     aria-label="Increase quantity"
//                     className="grid h-10 w-10 place-items-center rounded-lg text-[#1a3c2e] transition hover:bg-[#edf4ed] disabled:cursor-not-allowed disabled:opacity-30"
//                   >
//                     <Plus className="h-4 w-4" />
//                   </button>
//                 </div>

//                 {/* Add to cart */}
//                 <button
//                   type="button"
//                   onClick={handleAddToCart}
//                   disabled={!inStock}
//                   className={`flex h-[54px] flex-1 items-center justify-center gap-2.5 rounded-xl px-5 text-sm font-bold transition-all duration-300 ${
//                     !inStock
//                       ? 'cursor-not-allowed bg-gray-300 text-white'
//                       : addedToCart
//                         ? 'bg-[#2d6a4f] text-white shadow-lg shadow-[#2d6a4f]/20'
//                         : 'bg-[#1a3c2e] text-white shadow-lg shadow-[#1a3c2e]/10 hover:-translate-y-0.5 hover:bg-[#2d6a4f] hover:shadow-xl'
//                   }`}
//                 >
//                   {addedToCart ? (
//                     <>
//                       <CheckCircle className="h-14 w-5" />
//                       Added to cart
//                     </>
//                   ) : (
//                     <>
//                       <ShoppingCart className="h-14 w-5" />
//                       {inStock ? 'Add to cart' : 'Out of stock'}
//                     </>
//                   )}
//                 </button>
//               </div>

//               {/* Buy now */}
//               <button
//                 type="button"
//                 onClick={handleBuyNow}
//                 disabled={!inStock}
//                 className="mt-3 flex h-[54px] w-full items-center justify-center gap-2 rounded-xl border border-[#1a3c2e] bg-transparent text-sm font-bold text-[#1a3c2e] transition hover:bg-[#1a3c2e] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 Buy it now
//                 <ChevronRight className="h-4 w-4" />
//               </button>
//             </div>

//             {/* Promo banner */}
//             {(settings?.promo_code || settings?.promo_text) && (
//               <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#dce9dc] bg-gradient-to-br from-[#edf5ec] to-white p-4 sm:p-5">
//                 <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1a3c2e] text-white">
//                   <Tag className="h-4 w-4" />
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <p className="text-sm font-bold text-[#1a3c2e]">
//                     {settings.promo_text || 'Special offer for you'}
//                   </p>

//                   {settings.promo_code && (
//                     <div className="mt-2 flex flex-wrap items-center gap-2">
//                       <span className="text-xs text-[#526457]">
//                         Use code:
//                       </span>

//                       <span className="rounded-lg border border-dashed border-[#2d6a4f]/40 bg-white px-3 py-1.5 text-xs font-extrabold tracking-wider text-[#2d6a4f]">
//                         {settings.promo_code}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Trust badges */}
//             <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#e6ebe4] pt-6 sm:grid-cols-3">
//               {trustItems.map((item, index) => {
//                 const Icon = item.icon;

//                 return (
//                   <div
//                     key={index}
//                     className="flex items-center gap-3 rounded-xl border border-[#e8eee8] bg-white p-3 transition hover:border-[#c7ddc9]"
//                   >
//                     <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#edf4ed]">
//                       <Icon className="h-4 w-4 text-[#2d6a4f]" />
//                     </div>

//                     <div className="min-w-0">
//                       <p className="text-[11px] font-bold text-[#1a3c2e]">
//                         {item.title}
//                       </p>

//                       <p className="mt-1 text-[10px] leading-4 text-[#1a3c2e]/50">
//                         {item.description}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             <div className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] text-[#1a3c2e]/45">
//               <BadgeCheck className="h-3.5 w-3.5 text-[#2d6a4f]" />
//               A little more green, a little more happiness.
//             </div>
//           </section>
//         </div>

//         {/* Related Products */}
//         {related.length > 0 && (
//           <section className="mt-20 border-t border-[#e4eae2] pt-12 sm:mt-24 sm:pt-16">
//             <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
//               <div>
//                 <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dce9dc] bg-white px-3.5 py-2">
//                   <Sparkles className="h-3.5 w-3.5 text-[#2d6a4f]" />
//                   <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#2d6a4f]">
//                     Handpicked for you
//                   </span>
//                 </div>

//                 <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#1a3c2e] sm:text-4xl">
//                   You may also like
//                 </h2>

//                 <p className="mt-2 text-xs text-[#1a3c2e]/50 sm:text-sm">
//                   Discover more beautiful additions to your space.
//                 </p>
//               </div>

//               <Link
//                 to="/"
//                 className="group inline-flex items-center gap-2 text-xs font-bold text-[#2d6a4f] transition hover:text-[#1a3c2e]"
//               >
//                 Explore all

//                 <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf2e9] transition group-hover:bg-[#1a3c2e] group-hover:text-white">
//                   <ChevronRight className="h-4 w-4" />
//                 </span>
//               </Link>
//             </div>

//             {/* Related cards */}
//             <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
//               {related.map((item, index) => (
//                 <motion.div
//                   key={item.id}
//                   initial={
//                     reduceMotion ? false : { opacity: 0, y: 20 }
//                   }
//                   whileInView={{ opacity: 1, y: 0 }}
//                   viewport={{ once: true, amount: 0.15 }}
//                   transition={{
//                     duration: 0.4,
//                     delay: index * 0.07
//                   }}
//                 >
//                   <Link
//                     to={`/product/${item.id}`}
//                     className="group block overflow-hidden rounded-2xl border border-[#e8eee8] bg-white p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c7ddc9] hover:shadow-xl sm:p-3"
//                   >
//                     {/* Related image - 1:1 */}
//                     <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#edf0e9]">
//                       {(item.images?.[0] || item.img) && (
//                         <img
//                           src={item.images?.[0] || item.img}
//                           alt={item.name}
//                           loading="lazy"
//                           decoding="async"
//                           className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
//                         />
//                       )}

//                       <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition group-hover:opacity-100" />
//                     </div>

//                     <div className="px-1 pb-1 pt-3">
//                       <h3 className="line-clamp-1 text-xs font-semibold text-[#1a3c2e] transition group-hover:text-[#2d6a4f] sm:text-sm">
//                         {item.name}
//                       </h3>

//                       <div className="mt-2 flex items-center justify-between gap-2">
//                         <p className="text-sm font-bold text-[#1a3c2e]">
//                           {currency}
//                           {Number(item.price).toLocaleString('en-IN')}
//                         </p>

//                         <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eaf2e9] text-[#2d6a4f] transition group-hover:bg-[#1a3c2e] group-hover:text-white">
//                           <ChevronRight className="h-3.5 w-3.5" />
//                         </span>
//                       </div>
//                     </div>
//                   </Link>
//                 </motion.div>
//               ))}
//             </div>
//           </section>
//         )}
//       </main>

//       {/* Mobile Sticky Cart */}
//       <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#e3eae1] bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(26,60,46,0.08)] backdrop-blur-xl lg:hidden">
//         <div className="mx-auto flex max-w-xl items-center gap-3">
//           <div className="min-w-0 flex-1">
//             <p className="truncate text-[10px] font-medium text-[#1a3c2e]/50">
//               {product.name}
//             </p>

//             <p className="mt-0.5 text-lg font-extrabold leading-tight text-[#1a3c2e]">
//               {currency}
//               {currentPrice.toLocaleString('en-IN')}
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={handleAddToCart}
//             disabled={!inStock}
//             className={`flex h-12 min-w-[155px] items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white transition ${
//               !inStock
//                 ? 'cursor-not-allowed bg-gray-300'
//                 : addedToCart
//                   ? 'bg-[#2d6a4f]'
//                   : 'bg-[#1a3c2e] active:scale-[0.98]'
//             }`}
//           >
//             {addedToCart ? (
//               <>
//                 <CheckCircle className="h-4 w-4" />
//                 Added
//               </>
//             ) : (
//               <>
//                 <ShoppingCart className="h-4 w-4" />
//                 {inStock ? 'Add to cart' : 'Unavailable'}
//               </>
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Reusable Info Block
// const InfoBlock = ({ title, content, list = false }) => {
//   const items = useMemo(() => {
//     if (!list) return [];

//     if (Array.isArray(content)) {
//       return content
//         .map((item) =>
//           typeof item === 'object'
//             ? item.name || item.title || item.value || ''
//             : String(item)
//         )
//         .filter(Boolean);
//     }

//     if (typeof content === 'string') {
//       try {
//         const parsed = JSON.parse(content);

//         if (Array.isArray(parsed)) {
//           return parsed
//             .map((item) =>
//               typeof item === 'object'
//                 ? item.name || item.title || item.value || ''
//                 : String(item)
//             )
//             .filter(Boolean);
//         }
//       } catch {
//         // Treat as plain text
//       }

//       return content
//         .split(/\r?\n/)
//         .map((item) => item.trim())
//         .filter(Boolean);
//     }

//     return [];
//   }, [content, list]);

//   if (!content) return null;

//   return (
//     <section className="mt-4 rounded-2xl border border-[#e6ebe4] bg-white p-4 shadow-sm sm:p-5">
//       <h3 className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#1a3c2e]/60">
//         <Leaf className="h-3.5 w-3.5 text-[#2d6a4f]" />
//         {title}
//       </h3>

//       {list ? (
//         <ul className="space-y-2.5">
//           {items.map((item, index) => (
//             <li
//               key={index}
//               className="flex items-start gap-2.5 text-sm leading-6 text-[#526457]"
//             >
//               <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2d6a4f]" />
//               <span>{item}</span>
//             </li>
//           ))}
//         </ul>
//       ) : (
//         <p className="whitespace-pre-line text-sm leading-7 text-[#526457]">
//           {content}
//         </p>
//       )}
//     </section>
//   );
// };

// export default ProductDetail;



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

