
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import {
//   MapPin, Phone, User, CreditCard, CheckCircle,
//   Leaf, ShieldCheck, Truck, Tag, Package,
//   ArrowRight, LockKeyhole, ShoppingBag, Ticket,
//   Home, Wallet, Banknote, X, Sparkles
// } from 'lucide-react';

// import { useCart } from '../context/CartContext';
// import { useAuth } from '../context/AuthContext';
// import { api } from '../utils/api';

// // Load Razorpay checkout script
// const loadRazorpayScript = () => {
//   return new Promise((resolve) => {
//     if (window.Razorpay) {
//       resolve(true);
//       return;
//     }

//     const existingScript = document.querySelector(
//       'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
//     );

//     if (existingScript) {
//       existingScript.addEventListener('load', () => resolve(true));
//       existingScript.addEventListener('error', () => resolve(false));
//       return;
//     }

//     const script = document.createElement('script');
//     script.src = 'https://checkout.razorpay.com/v1/checkout.js';
//     script.onload = () => resolve(true);
//     script.onerror = () => resolve(false);

//     document.body.appendChild(script);
//   });
// };

// const Checkout = () => {
//   const { cart, total, subtotal, shipping, clearCart } = useCart();
//   const { user } = useAuth();
//   const navigate = useNavigate();

//   const orderPlacedRef = useRef(false);

//   const [placing, setPlacing] = useState(false);
//   const [applyingPromo, setApplyingPromo] = useState(false);

//   const [error, setError] = useState('');
//   const [statusMessage, setStatusMessage] = useState('');

//   const [promo, setPromo] = useState('');
//   const [discount, setDiscount] = useState(0);
//   const [promoMessage, setPromoMessage] = useState('');
//   const [appliedCode, setAppliedCode] = useState('');

//   // const [form, setForm] = useState({
//   //   name: user?.name || '',
//   //   phone: user?.phone || '',
//   //   address: user?.address || '',
//   //   city: user?.city || '',
//   //   pincode: user?.pincode || '',
//   //   paymentMethod: 'razorpay',
//   // });

//   const [form, setForm] = useState({
//   name: user?.name || '',
//   phone: user?.phone || '',
//   address: '',
//   city: '',
//   state: '',
//   pincode: '',
//   paymentMethod: 'razorpay',
// });

//   // Redirect only when cart is empty and order is not placed
//   useEffect(() => {
//     if (cart.length === 0 && !orderPlacedRef.current) {
//       navigate('/cart', { replace: true });
//     }
//   }, [cart.length, navigate]);

//   const update = (key) => (e) => {
//     setForm((prev) => ({
//       ...prev,
//       [key]: e.target.value,
//     }));
//   };

//   const formatPrice = (amount) =>
//     `₹${Number(amount || 0).toLocaleString('en-IN', {
//       maximumFractionDigits: 2,
//     })}`;

//   // Final amount displayed to customer
//   const finalTotal = Math.max(
//     0,
//     Number(total || 0) - Number(discount || 0)
//   );

//   // Apply promo code
//   const applyPromo = async () => {
//     if (applyingPromo || placing) return;

//     if (!promo.trim()) {
//       setPromoMessage('Please enter a promo code.');
//       return;
//     }

//     setApplyingPromo(true);
//     setPromoMessage('');
//     setError('');

//     try {
//       const result = await api('/promo-codes/validate', {
//         method: 'POST',
//         body: JSON.stringify({
//           code: promo.trim().toUpperCase(),
//           subtotal: Number(subtotal || 0),
//         }),
//       });

//       const discountAmount = Number(result?.discount) || 0;

//       if (!result?.success && discountAmount <= 0) {
//         throw new Error(
//           result?.error ||
//           result?.message ||
//           'This promo code is not valid.'
//         );
//       }

//       if (discountAmount <= 0) {
//         throw new Error(
//           'This promo code does not provide a valid discount.'
//         );
//       }

//       setDiscount(discountAmount);
//       setAppliedCode(
//         result?.code ||
//         result?.promoCode ||
//         promo.trim().toUpperCase()
//       );

//       setPromoMessage(
//         `Success! ${formatPrice(discountAmount)} discount applied.`
//       );
//     } catch (err) {
//       setDiscount(0);
//       setAppliedCode('');
//       setPromoMessage(err.message || 'Invalid promo code.');
//     } finally {
//       setApplyingPromo(false);
//     }
//   };

//   // Remove promo code
//   const removePromo = () => {
//     setPromo('');
//     setDiscount(0);
//     setAppliedCode('');
//     setPromoMessage('');
//   };

//   // Navigate after confirmed order/payment
//   const goToSuccess = (orderId, orderData) => {
//     orderPlacedRef.current = true;
//     clearCart();

//     navigate(`/order-success/${encodeURIComponent(orderId)}`, {
//       replace: true,
//       state: {
//         order: orderData,
//       },
//     });
//   };

//   // Validate delivery details
//   const validateForm = () => {
//     // if (
//     //   !form.name.trim() ||
//     //   !form.phone.trim() ||
//     //   !form.address.trim() ||
//     //   !form.city.trim() ||
//     //   !form.pincode.trim()
//     // ) {
//     if (
//   !form.name.trim() ||
//   !form.phone.trim() ||
//   !form.address.trim() ||
//   !form.city.trim() ||
//   !form.state.trim() ||
//   !form.pincode.trim()
// ) {
//       setError('Please fill in all delivery details.');
//       return false;
//     }

//     if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
//       setError('Please enter a valid 10-digit mobile number.');
//       return false;
//     }

//     if (!/^\d{6}$/.test(form.pincode.trim())) {
//       setError('Please enter a valid 6-digit pincode.');
//       return false;
//     }

//     return true;
//   };

//   // Place COD order or start Razorpay payment
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (placing) return;

//     if (!cart.length) {
//       navigate('/cart', { replace: true });
//       return;
//     }

//     setError('');
//     setStatusMessage('');

//     if (!validateForm()) return;

//     setPlacing(true);

//     try {
     
      

//       // =====================================
//       // RAZORPAY ONLINE PAYMENT
//       // =====================================

//       const scriptLoaded = await loadRazorpayScript();

//       if (!scriptLoaded) {
//         throw new Error(
//           'Unable to load Razorpay. Please check your internet connection.'
//         );
//       }

//       // Create Razorpay order on backend.
//       // Send promo code so backend calculates discounted amount.
//       const paymentOrder = await api('/orders/razorpay/create', {
//         method: 'POST',
//         body: JSON.stringify({
//           items: cart,
//           address: form,
//           promoCode: appliedCode || null,
//         }),
//       });

//       console.log('RAZORPAY CREATE RESPONSE:', paymentOrder);

//       if (paymentOrder?.success === false) {
//         throw new Error(
//           paymentOrder?.error ||
//           paymentOrder?.message ||
//           'Unable to initialize payment.'
//         );
//       }

//       const localOrderId =
//         paymentOrder?.orderId ??
//         paymentOrder?.order_id;

//       const razorpayOrderId =
//         paymentOrder?.razorpayOrderId ??
//         paymentOrder?.razorpay_order_id;

//       const razorpayKey =
//         paymentOrder?.key ??
//         paymentOrder?.key_id;

//       const razorpayAmount = Number(paymentOrder?.amount);

//       if (
//         !localOrderId ||
//         !razorpayOrderId ||
//         !razorpayKey ||
//         !Number.isFinite(razorpayAmount) ||
//         razorpayAmount <= 0
//       ) {
//         console.error(
//           'Invalid Razorpay response:',
//           paymentOrder
//         );

//         throw new Error(
//           paymentOrder?.error ||
//           'Invalid Razorpay order response. Please check your backend.'
//         );
//       }

//       const options = {
//         key: razorpayKey,
//         amount: razorpayAmount,
//         currency: paymentOrder?.currency || 'INR',

//         name: 'Cityscape Greenery',
//         description: 'Order Payment',

//         order_id: razorpayOrderId,

//         prefill: {
//           name: form.name,
//           contact: form.phone,
//           email: user?.email || '',
//         },

//         notes: {
//           local_order_id: String(localOrderId),
//           promo_code: appliedCode || '',
//         },

//         theme: {
//           color: '#1a3c2e',
//         },

//         modal: {
//           ondismiss: () => {
//             setPlacing(false);
//             setStatusMessage('');
//             setError(
//               'Payment was cancelled. Your cart is still saved.'
//             );
//           },
//         },

//         // Razorpay successful payment callback
//         handler: async (response) => {
//           try {
//             setError('');
//             setStatusMessage('Verifying your payment...');

//             const verification = await api(
//               '/orders/razorpay/verify',
//               {
//                 method: 'POST',
//                 body: JSON.stringify({
//                   orderId: localOrderId,
//                   razorpay_order_id: response.razorpay_order_id,
//                   razorpay_payment_id: response.razorpay_payment_id,
//                   razorpay_signature: response.razorpay_signature,
//                 }),
//               }
//             );

//             if (!verification?.success) {
//               throw new Error(
//                 verification?.error ||
//                 verification?.message ||
//                 'Payment verification failed.'
//               );
//             }

//             setStatusMessage(
//               'Payment successful! Redirecting...'
//             );

//             goToSuccess(
//               localOrderId,
//               verification?.order ||
//               verification?.data?.order ||
//               verification
//             );
//           } catch (verificationError) {
//             console.error(
//               'PAYMENT VERIFICATION ERROR:',
//               verificationError
//             );

//             setStatusMessage('');

//             setError(
//               'Payment may have been received, but confirmation failed. Please check My Orders or contact support before trying again.'
//             );

//             setPlacing(false);
//           }
//         },
//       };

//       const razorpay = new window.Razorpay(options);

//       razorpay.on('payment.failed', (response) => {
//         console.error(
//           'RAZORPAY PAYMENT FAILED:',
//           response
//         );

//         setError(
//           response?.error?.description ||
//           'Payment failed. Please try again.'
//         );

//         setStatusMessage('');
//       });

//       razorpay.open();
//     } catch (err) {
//       console.error('PLACE ORDER ERROR:', err);

//       setError(
//         err.message || 'Unable to place order. Please try again.'
//       );

//       setStatusMessage('');
//       setPlacing(false);
//     }
//   };

//   if (cart.length === 0) {
//     return null;
//   }

//   const paymentOptions = [
   
//     {
//       id: 'razorpay',
//       label: 'Online Payment',
//       description: 'UPI, Google Pay, PhonePe, Cards & Net Banking',
//       icon: Wallet,
//     },
//   ];

//   const inputClass =
//     'w-full rounded-xl border border-[#e8ebe5] bg-[#fcfdfb] px-4 py-3 text-sm text-[#1a3c2e] placeholder:text-gray-400 outline-none transition-all focus:border-[#2d6a4f] focus:bg-white focus:ring-4 focus:ring-[#2d6a4f]/10';

//   const labelClass =
//     'mb-2 block text-xs font-semibold tracking-wide text-[#344b3e]';

//   return (
//     <div className="min-h-screen bg-[#fcfbf7] pb-12 font-['DM_Sans',sans-serif]">

//       {/* Header */}
//       <div className="relative overflow-hidden bg-[#1a3c2e] px-4 pb-10 pt-9 sm:px-6 sm:pb-12 sm:pt-12">

//         <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
//         <div className="pointer-events-none absolute -right-8 -top-20 h-60 w-60 rounded-full border border-white/10" />
//         <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#2d6a4f]/30 blur-3xl" />

//         <div className="relative mx-auto max-w-6xl">

//           <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#a3d9b1] sm:text-xs">
//             <Leaf size={15} />
//             Cityscape Greenery
//           </div>

//           <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

//             <div>
//               <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
//                 <LockKeyhole size={12} />
//                 Secure Checkout
//               </div>

//               <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
//                 Complete your order
//               </h1>

//               <p className="mt-2 max-w-md text-xs leading-relaxed text-white/65 sm:text-sm">
//                 Just a few more steps to bring a little greenery into your space.
//               </p>
//             </div>

//             <div className="flex items-center gap-2 text-xs text-white/75">
//               <ShoppingBag size={16} className="text-[#a3d9b1]" />
//               {cart.length} {cart.length === 1 ? 'item' : 'items'} in your bag
//             </div>

//           </div>

//           {/* Checkout Progress */}
//           <div className="mt-8 flex max-w-md items-center gap-3">

//             <div className="flex items-center gap-2">
//               <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a3d9b1] text-[#1a3c2e]">
//                 <CheckCircle size={15} />
//               </span>
//               <span className="text-[10px] font-semibold text-white sm:text-xs">
//                 Cart
//               </span>
//             </div>

//             <div className="h-px flex-1 bg-white/25" />

//             <div className="flex items-center gap-2">
//               <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#a3d9b1] bg-[#2d6a4f] text-xs font-bold text-white">
//                 2
//               </span>
//               <span className="text-[10px] font-semibold text-white sm:text-xs">
//                 Checkout
//               </span>
//             </div>

//             <div className="h-px flex-1 bg-white/25" />

//             <div className="flex items-center gap-2">
//               <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 text-xs text-white/70">
//                 3
//               </span>
//               <span className="text-[10px] font-semibold text-white/60 sm:text-xs">
//                 Complete
//               </span>
//             </div>

//           </div>
//         </div>
//       </div>

//       {/* Main */}
//       <div className="mx-auto -mt-2 max-w-6xl px-3 pt-7 sm:px-6 sm:pt-9 lg:px-8">

//         <form
//           onSubmit={handleSubmit}
//           className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8"
//         >

//           {/* Left Column */}
//           <div className="space-y-5 lg:col-span-2">

//             {/* Delivery Address */}
//             <motion.section
//               initial={{ opacity: 0, y: 15 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_4px_25px_rgba(26,60,46,0.035)] sm:rounded-3xl"
//             >

//               <div className="flex items-center justify-between border-b border-[#eef0eb] px-4 py-4 sm:px-6 sm:py-5">

//                 <div className="flex items-center gap-3">
//                   <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4ee] text-[#2d6a4f]">
//                     <MapPin size={19} />
//                   </div>

//                   <div>
//                     <h2 className="text-sm font-bold text-[#1a3c2e] sm:text-base">
//                       Delivery Address
//                     </h2>
//                     <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
//                       Where should we deliver your plants?
//                     </p>
//                   </div>
//                 </div>

//                 <span className="hidden rounded-full bg-[#eef4ee] px-3 py-1 text-[10px] font-semibold text-[#2d6a4f] sm:inline-block">
//                   Required details
//                 </span>

//               </div>

//               <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">

//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>Full Name</label>

//                   <div className="relative">
//                     <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />

//                     <input
//                       required
//                       value={form.name}
//                       onChange={update('name')}
//                       placeholder="Enter your full name"
//                       className={`${inputClass} pl-11`}
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className={labelClass}>Phone Number</label>

//                   <div className="relative">
//                     <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />

//                     <input
//                       required
//                       type="tel"
//                       inputMode="numeric"
//                       maxLength={10}
//                       value={form.phone}
//                       onChange={update('phone')}
//                       placeholder="Enter phone number"
//                       className={`${inputClass} pl-11`}
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className={labelClass}>Pincode</label>

//                   <input
//                     required
//                     type="text"
//                     inputMode="numeric"
//                     maxLength={6}
//                     pattern="[0-9]{6}"
//                     value={form.pincode}
//                     onChange={update('pincode')}
//                     placeholder="6-digit pincode"
//                     className={inputClass}
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>Full Address</label>

//                   <div className="relative">
//                     <Home className="absolute left-3.5 top-3.5 text-gray-400" size={17} />

//                     <textarea
//                       required
//                       rows={3}
//                       value={form.address}
//                       onChange={update('address')}
//                       placeholder="House no., street, area, landmark..."
//                       className={`${inputClass} min-h-[100px] resize-none pl-11`}
//                     />
//                   </div>
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>City</label>

//                   <input
//                     required
//                     value={form.city}
//                     onChange={update('city')}
//                     placeholder="Enter your city"
//                     className={inputClass}
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//   <label className={labelClass}>State</label>

//   <input
//     required
//     type="text"
//     value={form.state}
//     onChange={update('state')}
//     placeholder="Enter your state"
//     className={inputClass}
//   />
// </div>

//               </div>
//             </motion.section>

//             {/* Payment Method */}
//             <motion.section
//               initial={{ opacity: 0, y: 15 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 0.08 }}
//               className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_4px_25px_rgba(26,60,46,0.035)] sm:rounded-3xl"
//             >

//               <div className="flex items-center gap-3 border-b border-[#eef0eb] px-4 py-4 sm:px-6 sm:py-5">

//                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4ee] text-[#2d6a4f]">
//                   <CreditCard size={19} />
//                 </div>

//                 <div>
//                   <h2 className="text-sm font-bold text-[#1a3c2e] sm:text-base">
//   Online Payment
// </h2>
// <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
//   Pay securely using Razorpay
// </p>
//                 </div>

//               </div>

//               <div className="space-y-3 p-4 sm:p-6">

//                 {paymentOptions.map((option) => {
//                   const Icon = option.icon;
//                   const selected = form.paymentMethod === option.id;

//                   return (
//                     <label
//                       key={option.id}
//                       className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition-all sm:gap-4 sm:p-4 ${
//                         selected
//                           ? 'border-[#2d6a4f] bg-[#f1f6f0] shadow-sm'
//                           : 'border-[#e9ece6] bg-white hover:border-[#b9cbbd]'
//                       }`}
//                     >

//                       <input
//                         type="radio"
//                         name="payment"
//                         value={option.id}
//                         checked={selected}
//                         onChange={update('paymentMethod')}
//                         className="sr-only"
//                       />

//                       <div
//                         className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
//                           selected
//                             ? 'bg-[#1a3c2e] text-white'
//                             : 'bg-[#f3f5f1] text-[#66806c]'
//                         }`}
//                       >
//                         <Icon size={19} />
//                       </div>

//                       <div className="min-w-0 flex-1">
//                         <p className="text-xs font-bold text-[#1a3c2e] sm:text-sm">
//                           {option.label}
//                         </p>
//                         <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
//                           {option.description}
//                         </p>
//                       </div>

//                       <div
//                         className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
//                           selected
//                             ? 'border-[#2d6a4f] bg-[#2d6a4f] text-white'
//                             : 'border-gray-300'
//                         }`}
//                       >
//                         {selected && <CheckCircle size={13} />}
//                       </div>

//                     </label>
//                   );
//                 })}

//                 {form.paymentMethod === 'razorpay' && (
//                   <div className="flex items-start gap-3 rounded-xl bg-[#f1f6f0] p-4 text-xs leading-relaxed text-[#2d6a4f]">
//                     <ShieldCheck size={18} className="shrink-0" />
//                     <p>
//                       Secure online payment powered by Razorpay.
//                       Pay using UPI, Google Pay, PhonePe, cards or net banking.
//                     </p>
//                   </div>
//                 )}

//               </div>
//             </motion.section>

//             {/* Trust Information */}
//             <div className="grid grid-cols-3 gap-2 sm:gap-3">

//               {[
//                 { icon: ShieldCheck, title: 'Secure', desc: 'Safe checkout' },
//                 { icon: Truck, title: 'Reliable', desc: '3-7 day delivery' },
//                 { icon: Leaf, title: 'Fresh', desc: 'Carefully packed' },
//               ].map((item) => {
//                 const Icon = item.icon;

//                 return (
//                   <div
//                     key={item.title}
//                     className="flex flex-col items-center justify-center rounded-2xl border border-[#e9ece6] bg-white px-2 py-4 text-center sm:flex-row sm:gap-2 sm:py-3"
//                   >
//                     <Icon size={18} className="mb-2 text-[#2d6a4f] sm:mb-0" />

//                     <div>
//                       <p className="text-[10px] font-bold text-[#1a3c2e] sm:text-xs">
//                         {item.title}
//                       </p>
//                       <p className="mt-0.5 text-[9px] text-gray-400 sm:text-[10px]">
//                         {item.desc}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}

//             </div>
//           </div>

//           {/* Right: Order Summary */}
//           <motion.aside
//             initial={{ opacity: 0, y: 15 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.12 }}
//             className="lg:sticky lg:top-24"
//           >

//             <div className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_6px_30px_rgba(26,60,46,0.055)] sm:rounded-3xl">

//               {/* Summary Header */}
//               <div className="flex items-center justify-between bg-[#1a3c2e] px-5 py-5 text-white sm:px-6">

//                 <div>
//                   <h2 className="text-base font-bold sm:text-lg">
//                     Order Summary
//                   </h2>
//                   <p className="mt-1 text-[10px] text-white/60 sm:text-xs">
//                     Review your items
//                   </p>
//                 </div>

//                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
//                   <ShoppingBag size={19} className="text-[#a3d9b1]" />
//                 </div>

//               </div>

//               {/* Cart Items */}
//               <div className="max-h-64 space-y-4 overflow-y-auto p-4 sm:p-5">

//                 {cart.map((item) => (
//                   <div
//                     key={`${item.id}-${item.selectedColor || 'default'}`}
//                     className="flex items-start justify-between gap-3"
//                   >

//                     <div className="flex min-w-0 items-start gap-3">

//                       <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f4ed] text-[#2d6a4f]">
//                         <Package size={17} />
//                       </div>

//                       <div className="min-w-0">
//                         <p className="truncate text-xs font-semibold text-[#1a3c2e]">
//                           {item.name}
//                         </p>

//                         <p className="mt-1 text-[10px] text-gray-400">
//                           Qty: {item.qty}
//                         </p>

//                         {item.colorName && (
//                           <p className="mt-1 text-[10px] text-gray-500">
//                             Colour: {item.colorName}
//                           </p>
//                         )}
//                       </div>

//                     </div>

//                     <p className="shrink-0 text-xs font-bold text-[#1a3c2e]">
//                       {formatPrice(Number(item.price) * Number(item.qty))}
//                     </p>

//                   </div>
//                 ))}

//               </div>

//               {/* Promo Code */}
//               <div className="border-y border-dashed border-[#e5e9e1] bg-[#fafbf8] p-4 sm:p-5">

//                 <div className="mb-3 flex items-center gap-2">
//                   <Ticket size={16} className="text-[#2d6a4f]" />
//                   <span className="text-xs font-bold text-[#1a3c2e]">
//                     Have a promo code?
//                   </span>
//                 </div>

//                 {appliedCode ? (

//                   <div className="flex items-center justify-between rounded-xl border border-[#cbdcca] bg-[#edf5ec] p-3">

//                     <div className="flex items-center gap-2">
//                       <CheckCircle size={16} className="text-[#2d6a4f]" />

//                       <div>
//                         <p className="text-xs font-bold text-[#1a3c2e]">
//                           {appliedCode}
//                         </p>
//                         <p className="text-[10px] text-[#2d6a4f]">
//                           {formatPrice(discount)} discount applied
//                         </p>
//                       </div>
//                     </div>

//                     <button
//                       type="button"
//                       onClick={removePromo}
//                       disabled={placing}
//                       className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-red-500 disabled:opacity-50"
//                       aria-label="Remove promo code"
//                     >
//                       <X size={15} />
//                     </button>

//                   </div>

//                 ) : (

//                   <div className="flex gap-2">

//                     <div className="relative min-w-0 flex-1">
//                       <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

//                       <input
//                         value={promo}
//                         disabled={placing || applyingPromo}
//                         onChange={(e) => {
//                           setPromo(e.target.value.toUpperCase());
//                           setPromoMessage('');
//                         }}
//                         onKeyDown={(e) => {
//                           if (e.key === 'Enter') {
//                             e.preventDefault();
//                             applyPromo();
//                           }
//                         }}
//                         placeholder="Enter code"
//                         className="w-full rounded-xl border border-[#e5e9e1] bg-white py-3 pl-9 pr-3 text-xs uppercase outline-none transition focus:border-[#2d6a4f] disabled:opacity-60"
//                       />
//                     </div>

//                     <button
//                       type="button"
//                       onClick={applyPromo}
//                       disabled={applyingPromo || placing}
//                       className="shrink-0 rounded-xl bg-[#eaf1e9] px-4 text-xs font-bold text-[#1a3c2e] transition hover:bg-[#dce9dc] disabled:opacity-50"
//                     >
//                       {applyingPromo ? 'Applying...' : 'Apply'}
//                     </button>

//                   </div>

//                 )}

//                 {promoMessage && (
//                   <p
//                     className={`mt-2 text-[10px] ${
//                       appliedCode ? 'text-[#2d6a4f]' : 'text-red-500'
//                     }`}
//                   >
//                     {promoMessage}
//                   </p>
//                 )}

//               </div>

//               {/* Price Details */}
//               <div className="space-y-3 p-4 sm:p-5">

//                 <div className="flex justify-between text-xs">
//                   <span className="text-gray-500">Subtotal</span>
//                   <span className="font-semibold text-[#1a3c2e]">
//                     {formatPrice(subtotal)}
//                   </span>
//                 </div>

//                 <div className="flex justify-between text-xs">
//                   <span className="text-gray-500">Shipping</span>

//                   <span className="font-semibold text-[#1a3c2e]">
//                     {Number(shipping || 0) === 0
//                       ? 'FREE'
//                       : formatPrice(shipping)}
//                   </span>
//                 </div>

//                 {discount > 0 && (
//                   <div className="flex justify-between text-xs">
//                     <span className="text-gray-500">Promo discount</span>

//                     <span className="font-semibold text-[#2d6a4f]">
//                       −{formatPrice(discount)}
//                     </span>
//                   </div>
//                 )}

//                 <div className="border-t border-dashed border-[#e5e9e1] pt-4">

//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-bold text-[#1a3c2e]">
//                       Total Amount
//                     </span>

//                     <span className="text-xl font-bold tracking-tight text-[#1a3c2e]">
//                       {formatPrice(finalTotal)}
//                     </span>
//                   </div>

//                   <p className="mt-1 text-right text-[10px] text-gray-400">
//                     Inclusive of applicable charges
//                   </p>

//                 </div>

//                 {/* Error Message */}
//                 {error && (
//                   <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-600">
//                     {error}
//                   </div>
//                 )}

//                 {/* Status Message */}
//                 {statusMessage && (
//                   <div className="rounded-xl border border-[#d5e7d5] bg-[#edf5ec] p-3 text-xs leading-relaxed text-[#2d6a4f]">
//                     {statusMessage}
//                   </div>
//                 )}

//                 {/* Place Order Button */}
//                 <button
//                   disabled={placing || applyingPromo}
//                   type="submit"
//                   className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a3c2e] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1a3c2e]/10 transition-all hover:bg-[#2d6a4f] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
//                 >

//                   {placing ? (
//                     <>
//                       <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
//                       {statusMessage || 'Processing...'}
//                     </>
//                   ) : (
//                     <>
//                       Pay Securely

//                       <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
//                     </>
//                   )}

//                 </button>

//                 <div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-gray-400">
//                   <LockKeyhole size={12} />
//                   Your information is safe and secure
//                 </div>

//               </div>
//             </div>

//             {/* Small Note */}
//             <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e7ece4] bg-[#f2f6ef] p-4">
//               <Sparkles size={17} className="mt-0.5 shrink-0 text-[#2d6a4f]" />

//               <p className="text-[10px] leading-relaxed text-[#526b58] sm:text-xs">
//                 Your plants will be carefully packed and delivered with love. Thank you for choosing greener living!
//               </p>
//             </div>

//           </motion.aside>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Checkout;



import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin, Phone, User, CreditCard, CheckCircle,
  Leaf, ShieldCheck, Truck, Tag, Package,
  ArrowRight, LockKeyhole, ShoppingBag, Ticket,
  Home, Wallet, X, Sparkles
} from 'lucide-react';

import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

// ============================================
// RAZORPAY SCRIPT LOADER
// ============================================

let razorpayScriptPromise = null;

const loadRazorpayScript = () => {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const scriptUrl = 'https://checkout.razorpay.com/v1/checkout.js';

    let script = document.querySelector(
      `script[src="${scriptUrl}"]`
    );

    const handleSuccess = () => {
      resolve(!!window.Razorpay);
    };

    const handleError = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };

    if (script) {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      script.addEventListener('load', handleSuccess, { once: true });
      script.addEventListener('error', handleError, { once: true });

      return;
    }

    script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;

    script.addEventListener('load', handleSuccess, { once: true });
    script.addEventListener('error', handleError, { once: true });

    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

// ============================================
// CHECKOUT COMPONENT
// ============================================

const Checkout = () => {
  const {
    cart,
    total,
    subtotal,
    shipping,
    clearCart
  } = useCart();

  const { user } = useAuth();

  const navigate = useNavigate();

  const orderPlacedRef = useRef(false);
  const submittingRef = useRef(false);

  const [placing, setPlacing] = useState(false);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [promo, setPromo] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');
  const [appliedCode, setAppliedCode] = useState('');

  // ============================================
  // FORM STATE
  // ============================================

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'razorpay',
  });

  // Auto-fill user details even when auth loads later.
  useEffect(() => {
    if (!user) return;

    setForm((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  // ============================================
  // EMPTY CART REDIRECT
  // ============================================

  useEffect(() => {
    if (cart.length === 0 && !orderPlacedRef.current) {
      navigate('/cart', { replace: true });
    }
  }, [cart.length, navigate]);

  // ============================================
  // FORM INPUT HANDLER
  // ============================================

  const update = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  const updatePhone = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);

    setForm((prev) => ({
      ...prev,
      phone: value,
    }));
  };

  const updatePincode = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);

    setForm((prev) => ({
      ...prev,
      pincode: value,
    }));
  };

  // ============================================
  // PRICE FORMAT
  // ============================================

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`;

  const finalTotal = Math.max(
    0,
    Number(total || 0) - Number(discount || 0)
  );

  // ============================================
  // PROMO CODE
  // ============================================

  const applyPromo = async () => {
    if (applyingPromo || placing || submittingRef.current) return;

    const enteredCode = promo.trim().toUpperCase();

    if (!enteredCode) {
      setPromoMessage('Please enter a promo code.');
      return;
    }

    setApplyingPromo(true);
    setPromoMessage('');
    setError('');

    try {
      const result = await api('/promo-codes/validate', {
        method: 'POST',
        body: JSON.stringify({
          code: enteredCode,
          subtotal: Number(subtotal || 0),
        }),
      });

      const discountAmount = Number(result?.discount) || 0;

      if (result?.success === false) {
        throw new Error(
          result?.error ||
          result?.message ||
          'This promo code is not valid.'
        );
      }

      if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
        throw new Error(
          result?.error ||
          result?.message ||
          'This promo code does not provide a valid discount.'
        );
      }

      setDiscount(discountAmount);

      setAppliedCode(
        result?.code ||
        result?.promoCode ||
        enteredCode
      );

      setPromo(enteredCode);

      setPromoMessage(
        `Success! ${formatPrice(discountAmount)} discount applied.`
      );

    } catch (err) {
      setDiscount(0);
      setAppliedCode('');

      setPromoMessage(
        err.message || 'Invalid promo code.'
      );
    } finally {
      setApplyingPromo(false);
    }
  };

  const removePromo = () => {
    if (placing) return;

    setPromo('');
    setDiscount(0);
    setAppliedCode('');
    setPromoMessage('');
  };

  // ============================================
  // ORDER SUCCESS
  // ============================================

  const goToSuccess = (orderId, orderData) => {
    orderPlacedRef.current = true;
    submittingRef.current = false;

    clearCart();

    navigate(
      `/order-success/${encodeURIComponent(orderId)}`,
      {
        replace: true,
        state: {
          order: orderData,
        },
      }
    );
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = () => {
    const name = form.name.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const pincode = form.pincode.trim();

    if (
      !name ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      setError('Please fill in all delivery details.');
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return false;
    }

    if (!/^\d{6}$/.test(pincode)) {
      setError('Please enter a valid 6-digit pincode.');
      return false;
    }

    if (form.paymentMethod !== 'razorpay') {
      setError('Please select online payment.');
      return false;
    }

    return true;
  };

  // ============================================
  // HANDLE CHECKOUT SUBMISSION
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submittingRef.current || placing) return;

    if (!cart.length) {
      navigate('/cart', { replace: true });
      return;
    }

    setError('');
    setStatusMessage('');

    if (!validateForm()) return;

    submittingRef.current = true;
    setPlacing(true);

    try {
      // Load Razorpay checkout script.
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load Razorpay. Please check your internet connection.'
        );
      }

      // Create order on backend.
      // Backend must calculate the final amount using database prices.
      const paymentOrder = await api('/orders/razorpay/create', {
        method: 'POST',
        body: JSON.stringify({
          items: cart,
          address: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
          },
          promoCode: appliedCode || null,
        }),
      });

      console.log('RAZORPAY CREATE RESPONSE:', paymentOrder);

      if (
        !paymentOrder ||
        paymentOrder.success === false
      ) {
        throw new Error(
          paymentOrder?.error ||
          paymentOrder?.message ||
          'Unable to initialize payment.'
        );
      }

      const localOrderId =
        paymentOrder?.orderId ??
        paymentOrder?.order_id;

      const razorpayOrderId =
        paymentOrder?.razorpayOrderId ??
        paymentOrder?.razorpay_order_id;

      const razorpayKey =
        paymentOrder?.key ??
        paymentOrder?.key_id;

      const razorpayAmount = Number(paymentOrder?.amount);

      if (
        !localOrderId ||
        !razorpayOrderId ||
        !razorpayKey ||
        !Number.isFinite(razorpayAmount) ||
        razorpayAmount <= 0
      ) {
        console.error(
          'Invalid Razorpay response:',
          paymentOrder
        );

        throw new Error(
          paymentOrder?.error ||
          'Invalid Razorpay order response. Please check your backend.'
        );
      }

      // ========================================
      // RAZORPAY OPTIONS
      // ========================================

      const options = {
        key: razorpayKey,

        amount: razorpayAmount,

        currency: paymentOrder?.currency || 'INR',

        name: 'Cityscape Greenery',

        description: 'Order Payment',

        order_id: razorpayOrderId,

        prefill: {
          name: form.name.trim(),
          contact: form.phone.trim(),
          email: user?.email || '',
        },

        notes: {
          local_order_id: String(localOrderId),
          promo_code: appliedCode || '',
        },

        theme: {
          color: '#1a3c2e',
        },

        // Customer closes Razorpay popup.
        modal: {
          ondismiss: () => {
            submittingRef.current = false;
            setPlacing(false);
            setStatusMessage('');

            setError(
              'Payment was cancelled. Your cart is still saved.'
            );
          },
        },

        // ======================================
        // PAYMENT SUCCESS CALLBACK
        // ======================================

        handler: async (response) => {
          try {
            setError('');
            setStatusMessage('Verifying your payment...');

            const verification = await api(
              '/orders/razorpay/verify',
              {
                method: 'POST',
                body: JSON.stringify({
                  orderId: localOrderId,

                  razorpay_order_id:
                    response.razorpay_order_id,

                  razorpay_payment_id:
                    response.razorpay_payment_id,

                  razorpay_signature:
                    response.razorpay_signature,
                }),
              }
            );

            if (!verification?.success) {
              throw new Error(
                verification?.error ||
                verification?.message ||
                'Payment verification failed.'
              );
            }

            setStatusMessage(
              'Payment successful! Redirecting...'
            );

            const orderData =
              verification?.order ||
              verification?.data?.order ||
              verification;

            goToSuccess(
              localOrderId,
              orderData
            );

          } catch (verificationError) {
            console.error(
              'PAYMENT VERIFICATION ERROR:',
              verificationError
            );

            setStatusMessage('');

            setError(
              'Payment may have been received, but confirmation failed. Please check My Orders or contact support before trying again.'
            );

            submittingRef.current = false;
            setPlacing(false);
          }
        },
      };

      // ========================================
      // OPEN RAZORPAY
      // ========================================

      const razorpay = new window.Razorpay(options);

      // Payment failure callback.
      razorpay.on('payment.failed', (response) => {
        console.error(
          'RAZORPAY PAYMENT FAILED:',
          response
        );

        submittingRef.current = false;

        setError(
          response?.error?.description ||
          'Payment failed. Please try again.'
        );

        setStatusMessage('');
        setPlacing(false);
      });

      razorpay.open();

    } catch (err) {
      console.error('PLACE ORDER ERROR:', err);

      setError(
        err.message ||
        'Unable to place order. Please try again.'
      );

      setStatusMessage('');

      submittingRef.current = false;
      setPlacing(false);
    }
  };

  // ============================================
  // EMPTY CART
  // ============================================

  if (cart.length === 0) {
    return null;
  }

  const paymentOptions = [
    {
      id: 'razorpay',
      label: 'Online Payment',
      description: 'UPI, Google Pay, PhonePe, Cards & Net Banking',
      icon: Wallet,
    },
  ];

  const inputClass =
    'w-full rounded-xl border border-[#e8ebe5] bg-[#fcfdfb] px-4 py-3 text-sm text-[#1a3c2e] placeholder:text-gray-400 outline-none transition-all focus:border-[#2d6a4f] focus:bg-white focus:ring-4 focus:ring-[#2d6a4f]/10';

  const labelClass =
    'mb-2 block text-xs font-semibold tracking-wide text-[#344b3e]';

  // ============================================
  // UI - SAME ORIGINAL DESIGN
  // ============================================

  return (
    <div className="min-h-screen bg-[#fcfbf7] pb-12 font-['DM_Sans',sans-serif]">

      {/* Header */}
      <div className="relative overflow-hidden bg-[#1a3c2e] px-4 pb-10 pt-9 sm:px-6 sm:pb-12 sm:pt-12">

        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-20 h-60 w-60 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#2d6a4f]/30 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">

          <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#a3d9b1] sm:text-xs">
            <Leaf size={15} />
            Cityscape Greenery
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
                <LockKeyhole size={12} />
                Secure Checkout
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
                Complete your order
              </h1>

              <p className="mt-2 max-w-md text-xs leading-relaxed text-white/65 sm:text-sm">
                Just a few more steps to bring a little greenery into your space.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-white/75">
              <ShoppingBag size={16} className="text-[#a3d9b1]" />
              {cart.length} {cart.length === 1 ? 'item' : 'items'} in your bag
            </div>

          </div>

          {/* Checkout Progress */}
          <div className="mt-8 flex max-w-md items-center gap-3">

            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a3d9b1] text-[#1a3c2e]">
                <CheckCircle size={15} />
              </span>
              <span className="text-[10px] font-semibold text-white sm:text-xs">
                Cart
              </span>
            </div>

            <div className="h-px flex-1 bg-white/25" />

            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#a3d9b1] bg-[#2d6a4f] text-xs font-bold text-white">
                2
              </span>
              <span className="text-[10px] font-semibold text-white sm:text-xs">
                Checkout
              </span>
            </div>

            <div className="h-px flex-1 bg-white/25" />

            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 text-xs text-white/70">
                3
              </span>
              <span className="text-[10px] font-semibold text-white/60 sm:text-xs">
                Complete
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto -mt-2 max-w-6xl px-3 pt-7 sm:px-6 sm:pt-9 lg:px-8">

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8"
        >

          {/* Left Column */}
          <div className="space-y-5 lg:col-span-2">

            {/* Delivery Address */}
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_4px_25px_rgba(26,60,46,0.035)] sm:rounded-3xl"
            >

              <div className="flex items-center justify-between border-b border-[#eef0eb] px-4 py-4 sm:px-6 sm:py-5">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4ee] text-[#2d6a4f]">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-[#1a3c2e] sm:text-base">
                      Delivery Address
                    </h2>
                    <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                      Where should we deliver your plants?
                    </p>
                  </div>
                </div>

                <span className="hidden rounded-full bg-[#eef4ee] px-3 py-1 text-[10px] font-semibold text-[#2d6a4f] sm:inline-block">
                  Required details
                </span>

              </div>

              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">

                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Name</label>

                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />

                    <input
                      required
                      value={form.name}
                      onChange={update('name')}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>

                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />

                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={updatePhone}
                      placeholder="Enter phone number"
                      autoComplete="tel"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Pincode</label>

                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={form.pincode}
                    onChange={updatePincode}
                    placeholder="6-digit pincode"
                    autoComplete="postal-code"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Address</label>

                  <div className="relative">
                    <Home className="absolute left-3.5 top-3.5 text-gray-400" size={17} />

                    <textarea
                      required
                      rows={3}
                      value={form.address}
                      onChange={update('address')}
                      placeholder="House no., street, area, landmark..."
                      autoComplete="street-address"
                      className={`${inputClass} min-h-[100px] resize-none pl-11`}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>City</label>

                  <input
                    required
                    value={form.city}
                    onChange={update('city')}
                    placeholder="Enter your city"
                    autoComplete="address-level2"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>State</label>

                  <input
                    required
                    type="text"
                    value={form.state}
                    onChange={update('state')}
                    placeholder="Enter your state"
                    autoComplete="address-level1"
                    className={inputClass}
                  />
                </div>

              </div>
            </motion.section>

            {/* Payment Method */}
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_4px_25px_rgba(26,60,46,0.035)] sm:rounded-3xl"
            >

              <div className="flex items-center gap-3 border-b border-[#eef0eb] px-4 py-4 sm:px-6 sm:py-5">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4ee] text-[#2d6a4f]">
                  <CreditCard size={19} />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#1a3c2e] sm:text-base">
                    Online Payment
                  </h2>
                  <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                    Pay securely using Razorpay
                  </p>
                </div>

              </div>

              <div className="space-y-3 p-4 sm:p-6">

                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = form.paymentMethod === option.id;

                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition-all sm:gap-4 sm:p-4 ${
                        selected
                          ? 'border-[#2d6a4f] bg-[#f1f6f0] shadow-sm'
                          : 'border-[#e9ece6] bg-white hover:border-[#b9cbbd]'
                      }`}
                    >

                      <input
                        type="radio"
                        name="payment"
                        value={option.id}
                        checked={selected}
                        onChange={update('paymentMethod')}
                        className="sr-only"
                      />

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          selected
                            ? 'bg-[#1a3c2e] text-white'
                            : 'bg-[#f3f5f1] text-[#66806c]'
                        }`}
                      >
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#1a3c2e] sm:text-sm">
                          {option.label}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
                          {option.description}
                        </p>
                      </div>

                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#2d6a4f] bg-[#2d6a4f] text-white'
                            : 'border-gray-300'
                        }`}
                      >
                        {selected && <CheckCircle size={13} />}
                      </div>

                    </label>
                  );
                })}

                {form.paymentMethod === 'razorpay' && (
                  <div className="flex items-start gap-3 rounded-xl bg-[#f1f6f0] p-4 text-xs leading-relaxed text-[#2d6a4f]">
                    <ShieldCheck size={18} className="shrink-0" />
                    <p>
                      Secure online payment powered by Razorpay.
                      Pay using UPI, Google Pay, PhonePe, cards or net banking.
                    </p>
                  </div>
                )}

              </div>
            </motion.section>

            {/* Trust Information */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">

              {[
                { icon: ShieldCheck, title: 'Secure', desc: 'Safe checkout' },
                { icon: Truck, title: 'Reliable', desc: '3-7 day delivery' },
                { icon: Leaf, title: 'Fresh', desc: 'Carefully packed' },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#e9ece6] bg-white px-2 py-4 text-center sm:flex-row sm:gap-2 sm:py-3"
                  >
                    <Icon size={18} className="mb-2 text-[#2d6a4f] sm:mb-0" />

                    <div>
                      <p className="text-[10px] font-bold text-[#1a3c2e] sm:text-xs">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[9px] text-gray-400 sm:text-[10px]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}

            </div>
          </div>

          {/* Right: Order Summary */}
          <motion.aside
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="lg:sticky lg:top-24"
          >

            <div className="overflow-hidden rounded-2xl border border-[#e9ece6] bg-white shadow-[0_6px_30px_rgba(26,60,46,0.055)] sm:rounded-3xl">

              {/* Summary Header */}
              <div className="flex items-center justify-between bg-[#1a3c2e] px-5 py-5 text-white sm:px-6">

                <div>
                  <h2 className="text-base font-bold sm:text-lg">
                    Order Summary
                  </h2>
                  <p className="mt-1 text-[10px] text-white/60 sm:text-xs">
                    Review your items
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <ShoppingBag size={19} className="text-[#a3d9b1]" />
                </div>

              </div>

              {/* Cart Items */}
              <div className="max-h-64 space-y-4 overflow-y-auto p-4 sm:p-5">

                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.selectedColor || 'default'}`}
                    className="flex items-start justify-between gap-3"
                  >

                    <div className="flex min-w-0 items-start gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f4ed] text-[#2d6a4f]">
                        <Package size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#1a3c2e]">
                          {item.name}
                        </p>

                        <p className="mt-1 text-[10px] text-gray-400">
                          Qty: {item.qty}
                        </p>

                        {item.colorName && (
                          <p className="mt-1 text-[10px] text-gray-500">
                            Colour: {item.colorName}
                          </p>
                        )}
                      </div>

                    </div>

                    <p className="shrink-0 text-xs font-bold text-[#1a3c2e]">
                      {formatPrice(Number(item.price) * Number(item.qty))}
                    </p>

                  </div>
                ))}

              </div>

              {/* Promo Code */}
              <div className="border-y border-dashed border-[#e5e9e1] bg-[#fafbf8] p-4 sm:p-5">

                <div className="mb-3 flex items-center gap-2">
                  <Ticket size={16} className="text-[#2d6a4f]" />
                  <span className="text-xs font-bold text-[#1a3c2e]">
                    Have a promo code?
                  </span>
                </div>

                {appliedCode ? (

                  <div className="flex items-center justify-between rounded-xl border border-[#cbdcca] bg-[#edf5ec] p-3">

                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-[#2d6a4f]" />

                      <div>
                        <p className="text-xs font-bold text-[#1a3c2e]">
                          {appliedCode}
                        </p>
                        <p className="text-[10px] text-[#2d6a4f]">
                          {formatPrice(discount)} discount applied
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={removePromo}
                      disabled={placing}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-red-500 disabled:opacity-50"
                      aria-label="Remove promo code"
                    >
                      <X size={15} />
                    </button>

                  </div>

                ) : (

                  <div className="flex gap-2">

                    <div className="relative min-w-0 flex-1">
                      <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                      <input
                        value={promo}
                        disabled={placing || applyingPromo}
                        onChange={(e) => {
                          setPromo(e.target.value.toUpperCase());
                          setPromoMessage('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            applyPromo();
                          }
                        }}
                        placeholder="Enter code"
                        className="w-full rounded-xl border border-[#e5e9e1] bg-white py-3 pl-9 pr-3 text-xs uppercase outline-none transition focus:border-[#2d6a4f] disabled:opacity-60"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={applyPromo}
                      disabled={applyingPromo || placing}
                      className="shrink-0 rounded-xl bg-[#eaf1e9] px-4 text-xs font-bold text-[#1a3c2e] transition hover:bg-[#dce9dc] disabled:opacity-50"
                    >
                      {applyingPromo ? 'Applying...' : 'Apply'}
                    </button>

                  </div>

                )}

                {promoMessage && (
                  <p
                    className={`mt-2 text-[10px] ${
                      appliedCode ? 'text-[#2d6a4f]' : 'text-red-500'
                    }`}
                  >
                    {promoMessage}
                  </p>
                )}

              </div>

              {/* Price Details */}
              <div className="space-y-3 p-4 sm:p-5">

                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold text-[#1a3c2e]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Shipping</span>

                  <span className="font-semibold text-[#1a3c2e]">
                    {Number(shipping || 0) === 0
                      ? 'FREE'
                      : formatPrice(shipping)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Promo discount</span>

                    <span className="font-semibold text-[#2d6a4f]">
                      −{formatPrice(discount)}
                    </span>
                  </div>
                )}

                <div className="border-t border-dashed border-[#e5e9e1] pt-4">

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#1a3c2e]">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold tracking-tight text-[#1a3c2e]">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>

                  <p className="mt-1 text-right text-[10px] text-gray-400">
                    Inclusive of applicable charges
                  </p>

                </div>

                {/* Error Message */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-600"
                  >
                    {error}
                  </div>
                )}

                {/* Status Message */}
                {statusMessage && (
                  <div
                    role="status"
                    className="rounded-xl border border-[#d5e7d5] bg-[#edf5ec] p-3 text-xs leading-relaxed text-[#2d6a4f]"
                  >
                    {statusMessage}
                  </div>
                )}

                {/* Place Order Button */}
                <button
                  disabled={placing || applyingPromo}
                  type="submit"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a3c2e] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1a3c2e]/10 transition-all hover:bg-[#2d6a4f] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {placing ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      {statusMessage || 'Processing...'}
                    </>
                  ) : (
                    <>
                      Pay Securely

                      <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                    </>
                  )}

                </button>

                <div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-gray-400">
                  <LockKeyhole size={12} />
                  Your information is safe and secure
                </div>

              </div>
            </div>

            {/* Small Note */}
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e7ece4] bg-[#f2f6ef] p-4">
              <Sparkles size={17} className="mt-0.5 shrink-0 text-[#2d6a4f]" />

              <p className="text-[10px] leading-relaxed text-[#526b58] sm:text-xs">
                Your plants will be carefully packed and delivered with love. Thank you for choosing greener living!
              </p>
            </div>

          </motion.aside>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
