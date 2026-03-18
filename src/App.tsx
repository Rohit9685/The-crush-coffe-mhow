/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coffee, 
  MapPin, 
  Clock, 
  Phone, 
  Instagram, 
  Star, 
  ChevronRight, 
  Menu as MenuIcon, 
  X, 
  MessageCircle, 
  ShoppingBag,
  ArrowRight,
  Utensils,
  Heart,
  User,
  LogOut,
  LogIn
} from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { cn } from './lib/utils';

// --- Constants ---
const CAFE_NAME = "The Crush Coffee";
const ADDRESS = "HQGG+XMX, Mhow - Indore Hwy, Kishanganj, Dr. Ambedkar Nagar";
const PHONE = "+91 98765 43210"; // Placeholder
const LOCATION = { lat: 22.5684, lng: 75.7658 };
const MAP_ID = "DEMO_MAP_ID";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// --- Data ---
const MENU_CATEGORIES = [
  { id: 'coffee', name: 'Coffee', icon: Coffee },
  { id: 'shakes', name: 'Shakes', icon: Utensils },
  { id: 'food', name: 'Food', icon: Utensils },
];

const MENU_ITEMS = [
  { id: 1, category: 'coffee', name: 'Cold Coffee', price: '₹120', image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=400', desc: 'Creamy, chilled, and perfectly balanced.' },
  { id: 2, category: 'coffee', name: 'Green Apple Ice Crusher', price: '₹140', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400', desc: 'Refreshing green apple with crushed ice.' },
  { id: 3, category: 'shakes', name: 'Thick Shake Beri Beri', price: '₹180', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=400', desc: 'Loaded with berries and thick cream.' },
  { id: 4, category: 'food', name: 'Mix Sauce Pasta', price: '₹220', image: 'https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?auto=format&fit=crop&q=80&w=400', desc: 'The perfect blend of red and white sauce.' },
  { id: 5, category: 'food', name: 'Classic Pizza', price: '₹250', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400', desc: 'Fresh dough, premium cheese, and herbs.' },
  { id: 6, category: 'food', name: 'Paratha Platter', price: '₹190', image: 'https://images.unsplash.com/photo-1626132646529-5003375a954e?auto=format&fit=crop&q=80&w=400', desc: 'Home-style parathas served with curd and pickle.' },
];

const REVIEWS = [
  { id: 1, name: "Rahul Sharma", rating: 5, text: "Best cold coffee in Mhow! The vibe is amazing for college students.", date: "2 days ago" },
  { id: 2, name: "Priya Singh", rating: 4, text: "Pizza is nice and the service is good. Great place to hang out with friends.", date: "1 week ago" },
  { id: 3, name: "Amit Verma", rating: 5, text: "Variety of dishes and each one is tasty. Mux sauce pasta is a must try!", date: "2 weeks ago" },
];

const GALLERY = [
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1559925393-8be0ec41b5ec?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600',
];

const MAP_IFRAME_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3685.123456789012!2d75.7658!3d22.5684!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDM0JzA2LjIiTiA3NcKwNDUnNTYuOSJF!5e0!3m2!1sen!2sin!4v1621234567890!5m2!1sen!2sin";

// --- Components ---

const AuthModal = ({ isOpen, onClose, onLogin }: { isOpen: boolean, onClose: () => void, onLogin: (name: string) => void }) => {
  const [name, setName] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative glass p-8 rounded-3xl w-full max-w-md border border-white/20"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-coffee-light hover:text-white">
          <X size={24} />
        </button>
        <h2 className="font-serif text-3xl font-bold text-white mb-2">{isSignup ? 'Join the Crush' : 'Welcome Back'}</h2>
        <p className="text-coffee-light mb-8 text-sm">Experience the best coffee in Mhow.</p>
        
        <form onSubmit={(e) => { e.preventDefault(); onLogin(name || 'Guest'); }} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-coffee-accent mb-2">Username</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-coffee-accent transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-coffee-accent mb-2">Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-coffee-accent transition-colors"
              required
            />
          </div>
          <button type="submit" className="w-full bg-coffee-accent text-white py-4 rounded-xl font-bold hover:bg-coffee-accent/80 transition-all mt-4">
            {isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>
        
        <p className="text-center text-sm text-coffee-light mt-6">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => setIsSignup(!isSignup)} className="text-coffee-cream font-bold ml-2 hover:underline">
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

const Navbar = ({ user, onLogout, onOpenAuth, cartCount }: { user: string | null, onLogout: () => void, onOpenAuth: () => void, cartCount: number }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-coffee-dark/80 backdrop-blur-lg border-b border-white/10" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <a href="#" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-coffee-accent rounded-full flex items-center justify-center">
            <Coffee className="text-coffee-cream w-6 h-6" />
          </div>
          <span className="font-serif text-xl font-bold text-coffee-cream tracking-tight">The Crush</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {['Home', 'About', 'Menu', 'Gallery', 'Reviews', 'Location'].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium hover:text-coffee-accent transition-colors">
              {item}
            </a>
          ))}
          <div className="flex items-center gap-4">
            <div className="relative">
              <ShoppingBag className="text-coffee-cream w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-coffee-accent text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-coffee-dark">
                  {cartCount}
                </span>
              )}
            </div>
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-coffee-cream font-bold">Welcome, {user}</span>
                <button onClick={onLogout} className="text-coffee-light hover:text-white transition-colors">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button onClick={onOpenAuth} className="bg-coffee-accent text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-coffee-accent/80 transition-all flex items-center gap-2">
                <LogIn size={16} /> Login
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 md:hidden">
          <div className="relative">
            <ShoppingBag className="text-coffee-cream w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-coffee-accent text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-coffee-dark">
                {cartCount}
              </span>
            )}
          </div>
          <button className="text-coffee-cream" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-coffee-medium border-b border-white/10 p-6 flex flex-col gap-4 md:hidden"
          >
            {['Home', 'About', 'Menu', 'Gallery', 'Reviews', 'Location'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-lg font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            {user ? (
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                <span className="font-bold text-coffee-cream">Welcome, {user}</span>
                <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="text-coffee-accent font-bold">Logout</button>
              </div>
            ) : (
              <button onClick={() => { onOpenAuth(); setIsMenuOpen(false); }} className="bg-coffee-accent text-white px-6 py-3 rounded-xl text-center font-semibold">
                Login
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background with Blur and Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=1920" 
          alt="Premium Cafe Background" 
          className="w-full h-full object-cover blur-[2px] scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Black gradient overlay (top to bottom) opacity 50% to 70% */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/70" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {/* Top Tagline Pill */}
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] mb-8 backdrop-blur-sm">
            Mhow’s Favorite Hangout
          </span>

          {/* Headline */}
          <h1 
            className="font-sans text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1.1] mb-8 tracking-[-1px] [text-shadow:0px_4px_20px_rgba(0,0,0,0.8)]"
          >
            Where Every Sip Feels <br className="hidden md:block" />
            Like a <span className="font-serif italic text-[#D4A373]">Crush</span>
          </h1>

          {/* Subtext */}
          <p className="text-white/90 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium [text-shadow:0px_2px_10px_rgba(0,0,0,0.5)]">
            Experience the perfect blend of premium taste and cozy vibes in the heart of Mhow.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <motion.a 
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              href="#menu" 
              className="w-full sm:w-auto bg-[#8B4513] text-white px-10 py-4 rounded-[8px] font-bold text-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              View Menu
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              href="#location" 
              className="w-full sm:w-auto border-2 border-white text-white px-10 py-4 rounded-[8px] font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              Visit Us
            </motion.a>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-1">
          <div className="w-1 h-2 bg-white/50 rounded-full" />
        </div>
      </motion.div>
    </section>
  );
};

const About = () => {
  return (
    <section id="about" className="py-24 px-6 bg-coffee-medium">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="aspect-square rounded-3xl overflow-hidden border-8 border-white/5">
            <img 
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800" 
              alt="Cafe Ambience" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 glass p-6 rounded-2xl hidden md:block">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-coffee-accent rounded-full flex items-center justify-center">
                <Star className="text-white fill-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">4.5</p>
                <p className="text-xs text-coffee-light uppercase tracking-wider">289+ Reviews</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-8">
            More Than Just a Cafe. <br />
            <span className="text-coffee-accent">It's a Vibe.</span>
          </h2>
          <p className="text-coffee-light text-lg leading-relaxed mb-8">
            The Crush Coffee is one of the most loved cafes in Mhow, known for its chill vibe, tasty food, and affordable pricing. Whether you're here for coffee, pasta, or a quick hangout, we serve experiences that keep you coming back.
          </p>
          
          <div className="grid grid-cols-2 gap-6">
            {[
              { label: "Affordable", value: "₹200–400" },
              { label: "Open Late", value: "Till 2 AM" },
              { label: "Variety", value: "50+ Items" },
              { label: "Atmosphere", value: "Cozy & Chill" },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs text-coffee-accent font-bold uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-lg font-bold text-white">{stat.value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Menu = ({ onAddToCart }: { onAddToCart: () => void }) => {
  const [activeCategory, setActiveCategory] = useState('coffee');

  return (
    <section id="menu" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-4">Our Menu Highlights</h2>
          <p className="text-coffee-light max-w-2xl mx-auto">Handcrafted with love, served with a smile. Explore our most loved treats.</p>
        </div>

        <div className="flex justify-center gap-4 mb-12 overflow-x-auto pb-4 no-scrollbar">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-2 px-8 py-3 rounded-full font-bold transition-all whitespace-nowrap",
                activeCategory === cat.id 
                  ? "bg-coffee-accent text-white shadow-lg shadow-coffee-accent/20" 
                  : "glass text-coffee-light hover:bg-white/10"
              )}
            >
              <cat.icon size={18} />
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="wait">
            {MENU_ITEMS.filter(item => item.category === activeCategory).map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-3xl overflow-hidden group"
              >
                <div className="h-64 overflow-hidden relative">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-coffee-dark/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                    <span className="text-coffee-cream font-bold">{item.price}</span>
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="text-xl font-bold text-white mb-2">{item.name}</h3>
                  <p className="text-sm text-coffee-light mb-6 line-clamp-2">{item.desc}</p>
                  <button 
                    onClick={onAddToCart}
                    className="w-full py-3 rounded-xl border border-coffee-accent/30 text-coffee-accent font-bold hover:bg-coffee-accent hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    Add to Order <ShoppingBag size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

const Gallery = () => {
  return (
    <section id="gallery" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-4">Cafe Moments</h2>
          <p className="text-coffee-light">A glimpse into the chill life at The Crush Coffee.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {GALLERY.map((img, i) => (
            <motion.div 
              key={i}
              whileHover={{ scale: 1.02 }}
              className="rounded-3xl overflow-hidden h-64 md:h-80 relative group"
            >
              <img 
                src={img} 
                alt={`Gallery ${i}`} 
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=600';
                }}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Heart className="text-white fill-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Reviews = () => {
  return (
    <section className="py-24 px-6 bg-coffee-medium overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-4">What Our Crushes Say</h2>
            <p className="text-coffee-light">Real feedback from our amazing community in Mhow.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={20} className="text-coffee-accent fill-coffee-accent" />)}
            </div>
            <span className="text-white font-bold text-xl">4.5 / 5.0</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {REVIEWS.map((review) => (
            <motion.div
              key={review.id}
              whileHover={{ y: -10 }}
              className="glass p-8 rounded-3xl relative"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} size={16} className="text-coffee-accent fill-coffee-accent" />
                ))}
              </div>
              <p className="text-white text-lg italic mb-6">"{review.text}"</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-coffee-cream">{review.name}</span>
                <span className="text-xs text-coffee-light uppercase tracking-wider">{review.date}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Location = () => {
  const mapRef = useRef<google.maps.Map | null>(null);

  return (
    <section id="location" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-8">Find Us Here</h2>
            <div className="space-y-8">
              <div className="flex gap-6">
                <div className="w-14 h-14 bg-coffee-accent/20 rounded-2xl flex items-center justify-center shrink-0 border border-coffee-accent/30">
                  <MapPin className="text-coffee-accent" />
                </div>
                <div>
                  <p className="text-xs text-coffee-accent font-bold uppercase tracking-widest mb-1">Address</p>
                  <p className="text-lg text-white leading-relaxed">{ADDRESS}</p>
                </div>
              </div>
              
              <div className="flex gap-6">
                <div className="w-14 h-14 bg-coffee-accent/20 rounded-2xl flex items-center justify-center shrink-0 border border-coffee-accent/30">
                  <Clock className="text-coffee-accent" />
                </div>
                <div>
                  <p className="text-xs text-coffee-accent font-bold uppercase tracking-widest mb-1">Timings</p>
                  <p className="text-lg text-white">Open Daily: 10 AM – 2 AM</p>
                </div>
              </div>

              <div className="flex gap-6">
                <div className="w-14 h-14 bg-coffee-accent/20 rounded-2xl flex items-center justify-center shrink-0 border border-coffee-accent/30">
                  <Phone className="text-coffee-accent" />
                </div>
                <div>
                  <p className="text-xs text-coffee-accent font-bold uppercase tracking-widest mb-1">Contact</p>
                  <p className="text-lg text-white">{PHONE}</p>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-4">
                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS)}`}
                  target="_blank"
                  className="inline-flex items-center gap-2 bg-coffee-accent text-white px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform"
                >
                  Get Directions <ChevronRight size={20} />
                </a>
                <a 
                  href="tel:+919876543210"
                  className="inline-flex items-center gap-2 glass text-white px-8 py-4 rounded-full font-bold hover:bg-white/10 transition-all"
                >
                  <Phone size={20} /> Call Now
                </a>
              </div>
            </div>
          </div>

          <div className="h-[500px] rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl relative">
            {hasValidKey ? (
              <APIProvider apiKey={API_KEY} version="weekly">
                <Map
                  defaultCenter={LOCATION}
                  defaultZoom={15}
                  mapId={MAP_ID}
                  disableDefaultUI={true}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <AdvancedMarker position={LOCATION}>
                    <Pin background="#78350f" glyphColor="#fef3c7" borderColor="#78350f" />
                  </AdvancedMarker>
                </Map>
              </APIProvider>
            ) : (
              <iframe 
                src={MAP_IFRAME_URL}
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-coffee-dark pt-24 pb-12 px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-2">
            <a href="#" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-coffee-accent rounded-full flex items-center justify-center">
                <Coffee className="text-coffee-cream w-6 h-6" />
              </div>
              <span className="font-serif text-2xl font-bold text-coffee-cream tracking-tight">The Crush Coffee</span>
            </a>
            <p className="text-coffee-light max-w-sm mb-8 leading-relaxed">
              Serving the best coffee and food in Mhow. A place where every sip feels like a crush. Join us for good vibes and great memories.
            </p>
            <div className="flex gap-4">
              {[Instagram, MessageCircle, Phone].map((Icon, i) => (
                <a key={i} href="#" className="w-12 h-12 glass rounded-full flex items-center justify-center hover:bg-coffee-accent hover:text-white transition-all">
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-coffee-light">
              {['Home', 'About', 'Menu', 'Gallery', 'Location'].map(item => (
                <li key={item}><a href={`#${item.toLowerCase()}`} className="hover:text-coffee-accent transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Contact Info</h4>
            <ul className="space-y-4 text-coffee-light">
              <li className="flex gap-3"><MapPin size={18} className="text-coffee-accent shrink-0" /> {ADDRESS}</li>
              <li className="flex gap-3"><Phone size={18} className="text-coffee-accent shrink-0" /> {PHONE}</li>
              <li className="flex gap-3"><Clock size={18} className="text-coffee-accent shrink-0" /> 10 AM – 2 AM</li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-coffee-light">
          <p>© 2026 The Crush Coffee. All rights reserved.</p>
          <p className="italic">"Good Coffee. Good Food. Good Vibes."</p>
        </div>
      </div>
    </footer>
  );
};

const FloatingActions = () => {
  return (
    <>
      <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-4">
        <motion.a 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          href="https://wa.me/919876543210?text=Hi,%20I%20want%20to%20visit%20The%20Crush%20Coffee" 
          target="_blank"
          className="w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-500/20"
        >
          <MessageCircle size={28} />
        </motion.a>
      </div>

      <div className="fixed bottom-6 right-6 z-40">
        <motion.a 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          href="https://www.zomato.com"
          target="_blank"
          className="bg-coffee-accent text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-coffee-accent/30 flex items-center gap-2"
        >
          <ShoppingBag size={20} /> Order Now
        </motion.a>
      </div>
    </>
  );
};

const OfferBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-coffee-accent text-white py-2 px-6 fixed top-0 left-0 right-0 z-[60] flex items-center justify-center gap-4 text-sm font-bold">
      <span>🎉 Flat 10% OFF on your first visit!</span>
      <button onClick={() => setIsVisible(false)} className="hover:scale-110 transition-transform">
        <X size={16} />
      </button>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [cart, setCart] = useState<number>(0);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('crush_coffee_user');
    if (savedUser) setUser(savedUser);
    
    // SEO Meta Tags
    document.title = "The Crush Coffee | Mhow's Favorite Hangout";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Experience the best coffee, pasta, and vibes at The Crush Coffee in Mhow. Open late till 2 AM. Visit us for a premium yet affordable hangout.');
    }
  }, []);

  const handleLogin = (name: string) => {
    localStorage.setItem('crush_coffee_user', name);
    setUser(name);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('crush_coffee_user');
    setUser(null);
  };

  const addToCart = () => {
    setCart(prev => prev + 1);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-coffee-accent selection:text-white">
      <OfferBanner />
      <Navbar user={user} onLogout={handleLogout} onOpenAuth={() => setIsAuthModalOpen(true)} cartCount={cart} />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLogin={handleLogin} />
      <Hero />
      <About />
      <Menu onAddToCart={addToCart} />
      <Reviews />
      <Gallery />
      <Location />
      
      {/* Contact Section */}
      <section id="contact" className="py-24 px-6 bg-coffee-accent">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-white mb-8">Ready for a Crush?</h2>
          <p className="text-white/80 text-xl mb-12">Visit us today or order your favorites online. We're open till 2 AM!</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="tel:+919876543210" className="bg-white text-coffee-accent px-10 py-4 rounded-full font-bold text-lg hover:bg-coffee-cream transition-colors flex items-center gap-2">
              <Phone size={20} /> Call Now
            </a>
            <a href="https://www.zomato.com" target="_blank" className="bg-coffee-dark text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-black transition-colors flex items-center gap-2">
              <ShoppingBag size={20} /> Order Online
            </a>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingActions />
    </div>
  );
}
