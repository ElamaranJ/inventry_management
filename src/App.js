import React, { useState, useEffect, useRef } from 'react';
import { Package, AlertTriangle, TrendingUp, TrendingDown, Calendar, BarChart3, Plus, Minus, Moon, Sun, Bell, Search, Menu, X, ChevronRight, Zap, Shield, Clock, Check, XCircle, Info, AlertCircle } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const EnhancedPremiumInventorySystem = () => {
  const [products, setProducts] = useState([
    { id: 1, name: 'Milk', category: 'Dairy', quantity: 50, minLevel: 20, expiryDate: '2024-12-20', price: 3.5, image: '🥛' },
    { id: 2, name: 'Bread', category: 'Bakery', quantity: 15, minLevel: 25, expiryDate: '2024-12-16', price: 2.5, image: '🍞' },
    { id: 3, name: 'Cheese', category: 'Dairy', quantity: 30, minLevel: 15, expiryDate: '2024-12-25', price: 5.0, image: '🧀' },
    { id: 4, name: 'Apples', category: 'Fruits', quantity: 100, minLevel: 30, expiryDate: '2024-12-18', price: 1.2, image: '🍎' },
    { id: 5, name: 'Yogurt', category: 'Dairy', quantity: 8, minLevel: 20, expiryDate: '2024-12-15', price: 4.0, image: '🥤' },
    { id: 6, name: 'Eggs', category: 'Dairy', quantity: 60, minLevel: 30, expiryDate: '2024-12-22', price: 6.0, image: '🥚' },
  ]);

  const [transactions, setTransactions] = useState([
    { id: 1, productId: 1, type: 'in', quantity: 30, date: '2024-12-10' },
    { id: 2, productId: 2, type: 'out', quantity: 10, date: '2024-12-12' },
    { id: 3, productId: 4, type: 'in', quantity: 50, date: '2024-12-13' },
  ]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [transactionQty, setTransactionQty] = useState('');
  const [reportPeriod, setReportPeriod] = useState('daily');
  const [darkMode, setDarkMode] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [animatedStats, setAnimatedStats] = useState({ total: 0, lowStock: 0, expiring: 0, value: 0 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tabTransitioning, setTabTransitioning] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [cursorTrail, setCursorTrail] = useState([]);

  const statsRef = useRef(null);
  const heroRef = useRef(null);
  const toastIdRef = useRef(0);

  // Initial loading effect
  useEffect(() => {
    setTimeout(() => setIsLoading(false), 1500);
  }, []);

  // Scroll handling with parallax
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mouse tracking for 3D effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      
      // Cursor trail effect
      setCursorTrail(prev => {
        const newTrail = [...prev, { x: e.clientX, y: e.clientY, id: Date.now() }];
        return newTrail.slice(-5);
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up');
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach((el, idx) => {
      el.style.transitionDelay = `${idx * 100}ms`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeTab]);

  // Stats animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateStats();
        }
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const animateStats = () => {
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    const lowStock = lowStockProducts.length;
    const expiring = expiringProducts.length;
    const value = totalValue;

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = Math.pow(step / steps, 0.5); // Ease-out effect
      setAnimatedStats({
        total: Math.floor(products.length * progress),
        lowStock: Math.floor(lowStock * progress),
        expiring: Math.floor(expiring * progress),
        value: Math.floor(value * progress)
      });
      if (step >= steps) {
        clearInterval(timer);
        setAnimatedStats({
          total: products.length,
          lowStock,
          expiring,
          value
        });
      }
    }, interval);
  };

  // Enhanced toast notification system
  const showToast = (message, type = 'success') => {
    const id = toastIdRef.current++;
    const newToast = { id, message, type, progress: 100 };
    setToasts(prev => [...prev, newToast]);

    // Progress countdown
    const duration = 3000;
    const steps = 30;
    const decrement = 100 / steps;
    let currentProgress = 100;

    const progressInterval = setInterval(() => {
      currentProgress -= decrement;
      setToasts(prev => prev.map(t => t.id === id ? { ...t, progress: currentProgress } : t));
      if (currentProgress <= 0) {
        clearInterval(progressInterval);
      }
    }, duration / steps);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  // Tab transition handler
  const handleTabChange = (tabId) => {
    setTabTransitioning(true);
    setTimeout(() => {
      setActiveTab(tabId);
      setTimeout(() => setTabTransitioning(false), 50);
    }, 200);
  };

  const getExpiryStatus = (expiryDate) => {
    const today = new Date('2024-12-14');
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) return { status: 'expired', color: 'bg-red-100 text-red-800', label: 'Expired' };
    if (daysUntilExpiry <= 3) return { status: 'expiring', color: 'bg-orange-100 text-orange-800', label: 'Expiring Soon' };
    return { status: 'safe', color: 'bg-green-100 text-green-800', label: 'Safe' };
  };

  const handleTransaction = (type) => {
    if (!selectedProduct || !transactionQty || transactionQty <= 0) {
      showToast('Please select a product and enter a valid quantity', 'error');
      return;
    }

    const qty = parseInt(transactionQty);
    const newTransaction = {
      id: transactions.length + 1,
      productId: selectedProduct.id,
      type,
      quantity: qty,
      date: new Date().toISOString().split('T')[0]
    };

    setTransactions([...transactions, newTransaction]);
    
    setProducts(products.map(p => 
      p.id === selectedProduct.id 
        ? { ...p, quantity: type === 'in' ? p.quantity + qty : Math.max(0, p.quantity - qty) }
        : p
    ));

    showToast(`${type === 'in' ? 'Added' : 'Removed'} ${qty} units of ${selectedProduct.name}`, 'success');
    setTransactionQty('');
    setSelectedProduct(null);
  };

  const lowStockProducts = products.filter(p => p.quantity < p.minLevel);
  const expiringProducts = products.filter(p => getExpiryStatus(p.expiryDate).status === 'expiring');
  const expiredProducts = products.filter(p => getExpiryStatus(p.expiryDate).status === 'expired');
  const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);

  const chartData = products.map(p => ({
    name: p.name,
    quantity: p.quantity,
    minLevel: p.minLevel
  }));

  const categoryData = ['Dairy', 'Bakery', 'Fruits'].map(category => ({
    name: category,
    value: products.filter(p => p.category === category).reduce((sum, p) => sum + p.quantity, 0)
  }));

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

  // Loading Skeleton Component
  const SkeletonCard = () => (
    <div className={`backdrop-blur-xl rounded-3xl p-6 border ${
      darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
    }`}>
      <div className="animate-pulse space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2 flex-1">
            <div className={`h-4 rounded w-1/3 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
            <div className={`h-8 rounded w-1/2 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
          </div>
          <div className={`w-16 h-16 rounded-2xl ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
        </div>
        <div className={`h-1 rounded-full w-full ${darkMode ? 'bg-gray-700' : 'bg-gray-300'} shimmer`}></div>
      </div>
    </div>
  );

  // Toast Component with enhanced animations
  const ToastNotification = ({ toast }) => {
    const icons = {
      success: <Check className="w-5 h-5" />,
      error: <XCircle className="w-5 h-5" />,
      warning: <AlertCircle className="w-5 h-5" />,
      info: <Info className="w-5 h-5" />
    };

    const colors = {
      success: 'from-green-500 to-green-600 border-green-400',
      error: 'from-red-500 to-red-600 border-red-400',
      warning: 'from-orange-500 to-orange-600 border-orange-400',
      info: 'from-blue-500 to-blue-600 border-blue-400'
    };

    return (
      <div className={`relative overflow-hidden backdrop-blur-xl rounded-2xl shadow-2xl border-2 bg-gradient-to-r ${colors[toast.type]} text-white toast-slide-in`}>
        <div className="px-6 py-4 flex items-center gap-3">
          <div className="toast-icon-bounce">{icons[toast.type]}</div>
          <span className="font-semibold flex-1">{toast.message}</span>
        </div>
        <div className="h-1 bg-white/30">
          <div 
            className="h-full bg-white transition-all duration-100 ease-linear"
            style={{ width: `${toast.progress}%` }}
          />
        </div>
      </div>
    );
  };

  // 3D Card Tilt Component
  const TiltCard = ({ children, className }) => {
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = (y - centerY) / 20;
      const tiltY = (centerX - x) / 20;
      setTilt({ x: tiltX, y: tiltY });
    };

    const handleMouseLeave = () => {
      setTilt({ x: 0, y: 0 });
    };

    return (
      <div
        ref={cardRef}
        className={className}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.2s ease-out'
        }}
      >
        {children}
      </div>
    );
  };

  const HeroSection = () => (
    <div ref={heroRef} className="relative overflow-hidden mb-8">
      {/* Parallax Background */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: darkMode 
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          transform: `translateY(${scrollY * 0.3}px) scale(1.1)`
        }}
      />
      
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 rounded-full ${darkMode ? 'bg-white/20' : 'bg-white/40'} floating-particle`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div className="relative backdrop-blur-3xl bg-white/10 dark:bg-gray-900/10 rounded-3xl p-8 md:p-12 border border-white/20">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 backdrop-blur-xl rounded-full border border-blue-500/30">
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-blue-300">Real-time Inventory Tracking</span>
            </div>
            <h1 className={`text-5xl md:text-6xl font-bold gradient-text-animated ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Smart Inventory
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent"> Management</span>
            </h1>
            <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Track, manage, and optimize your inventory with AI-powered insights and real-time analytics.
            </p>
            <div className="flex gap-4">
              <button className="ripple-button px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-300">
                Get Started
              </button>
              <button className={`ripple-button px-8 py-4 backdrop-blur-xl rounded-2xl font-semibold border transition-all duration-300 hover:scale-105 ${
                darkMode ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}>
                Learn More
              </button>
            </div>
          </div>
          <div 
            className="relative animate-float"
            style={{
              transform: `translateY(${Math.sin(scrollY * 0.01) * 10}px)`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl blur-3xl opacity-20 animate-pulse-slow" />
            <TiltCard className={`relative backdrop-blur-2xl rounded-3xl p-8 border ${
              darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-white/50'
            }`}>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-blue-500/10 rounded-2xl hover-glow">
                  <Shield className="w-8 h-8 text-blue-500" />
                  <div>
                    <div className="text-2xl font-bold text-blue-500">100%</div>
                    <div className="text-xs text-gray-500">Secure</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-purple-500/10 rounded-2xl hover-glow">
                  <Clock className="w-8 h-8 text-purple-500" />
                  <div>
                    <div className="text-2xl font-bold text-purple-500">24/7</div>
                    <div className="text-xs text-gray-500">Support</div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="space-y-8">
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-on-scroll">
          {[
            { label: 'Total Products', value: animatedStats.total, icon: Package, color: 'blue', gradient: 'from-blue-500 to-blue-600' },
            { label: 'Low Stock', value: animatedStats.lowStock, icon: AlertTriangle, color: 'red', gradient: 'from-red-500 to-red-600' },
            { label: 'Expiring Soon', value: animatedStats.expiring, icon: Calendar, color: 'orange', gradient: 'from-orange-500 to-orange-600' },
            { label: 'Total Value', value: `$${animatedStats.value.toFixed(2)}`, icon: BarChart3, color: 'green', gradient: 'from-green-500 to-green-600' }
          ].map((stat, idx) => (
            <TiltCard
              key={idx}
              className={`group relative overflow-hidden backdrop-blur-xl rounded-3xl p-6 border transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              <div className="relative flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</p>
                  <p className={`text-3xl font-bold counting-number ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                </div>
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} transform group-hover:rotate-12 transition-transform duration-500 icon-bounce`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${stat.gradient} progress-bar`} />
            </TiltCard>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className={`backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Stock Levels</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" stroke={darkMode ? '#9ca3af' : '#6b7280'} />
              <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }}
              />
              <Bar dataKey="quantity" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="minLevel" fill="#f59e0b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Category Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={`backdrop-blur-xl rounded-3xl border overflow-hidden animate-on-scroll ${
        darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
      }`}>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Product Inventory</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={darkMode ? 'bg-gray-900/50' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Product</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Category</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Stock</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Min Level</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Expiry</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Status</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {products.map((product, idx) => {
                const expiryStatus = getExpiryStatus(product.expiryDate);
                const isLowStock = product.quantity < product.minLevel;
                const percentage = (product.quantity / product.minLevel) * 100;
                
                return (
                  <tr 
                    key={product.id} 
                    className={`transition-all duration-300 hover:scale-[1.01] ${
                      darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="text-4xl transform hover:scale-125 transition-transform duration-300 product-image-zoom">{product.image}</div>
                        <div>
                          <div className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{product.name}</div>
                          <div className="text-sm text-gray-500">${product.price}</div>
                        </div>
                      </div>
                    </td>
                    <td className={`px-6 py-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{product.category}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <span className={`text-lg font-bold ${isLowStock ? 'text-red-500' : darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {product.quantity}
                        </span>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-full rounded-full animated-progress ${
                              percentage < 50 ? 'bg-gradient-to-r from-red-600 to-red-500' : 
                              percentage < 80 ? 'bg-gradient-to-r from-orange-600 to-orange-500' : 
                              'bg-gradient-to-r from-green-600 to-green-500'
                            }`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={`px-6 py-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{product.minLevel}</td>
                    <td className={`px-6 py-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{product.expiryDate}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full shadow-md transition-colors duration-300 ${expiryStatus.color}`}>
                        {expiryStatus.status === 'expiring' && <AlertTriangle className="w-4 h-4" />}
                        {expiryStatus.status === 'expired' && <XCircle className="w-4 h-4" />}
                        {expiryStatus.status === 'safe' && <Check className="w-4 h-4" />}
                        {expiryStatus.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 space-x-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="p-2 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors duration-200"
                        title="Open Transaction Modal"
                      >
                        <Zap className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const TransactionView = () => (
    <div className="space-y-8">
      <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} animate-fade-in-up`}>
        <TrendingUp className="inline-block w-8 h-8 mr-2 text-green-500" />
        Inventory Transactions
      </h2>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className={`md:col-span-1 backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>New Transaction</h3>
          
          <div className="space-y-4">
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Select Product</label>
            <select
              value={selectedProduct?.id || ''}
              onChange={(e) => setSelectedProduct(products.find(p => p.id === parseInt(e.target.value)))}
              className={`w-full p-3 border rounded-xl shadow-inner transition-colors ${
                darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="">-- Select a Product --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.quantity} in stock)</option>
              ))}
            </select>
            
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} pt-2`}>Quantity</label>
            <input
              type="number"
              value={transactionQty}
              onChange={(e) => setTransactionQty(e.target.value)}
              placeholder="Enter quantity"
              min="1"
              className={`w-full p-3 border rounded-xl shadow-inner transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
            
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => handleTransaction('in')}
                disabled={!selectedProduct || !transactionQty}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl font-semibold shadow-md hover:bg-green-600 disabled:opacity-50 transition-all duration-300 ripple-button"
              >
                <Plus className="w-5 h-5" /> Stock In
              </button>
              <button
                onClick={() => handleTransaction('out')}
                disabled={!selectedProduct || !transactionQty || selectedProduct?.quantity < parseInt(transactionQty)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl font-semibold shadow-md hover:bg-red-600 disabled:opacity-50 transition-all duration-300 ripple-button"
              >
                <Minus className="w-5 h-5" /> Stock Out
              </button>
            </div>
          </div>
        </div>

        <div className={`md:col-span-2 backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Recent Activity</h3>
          <div className="h-64 overflow-y-auto space-y-3">
            {transactions
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 10)
              .map(t => {
                const product = products.find(p => p.id === t.productId);
                const isIncoming = t.type === 'in';
                const icon = isIncoming ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />;
                const color = isIncoming ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500';

                return (
                  <div key={t.id} className={`flex items-center p-3 rounded-xl transition-all duration-300 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                    <div className={`p-2 rounded-full mr-4 ${color}`}>
                      {icon}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {isIncoming ? 'Stock In' : 'Stock Out'}: {product?.name || 'Unknown Product'}
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Quantity: <span className={`font-bold ${isIncoming ? 'text-green-500' : 'text-red-500'}`}>{t.quantity}</span>
                      </p>
                    </div>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{t.date}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );

  const ReportsView = () => {
    const transactionData = transactions.reduce((acc, t) => {
      const date = t.date;
      const key = date; // Simple daily for now

      if (!acc[key]) {
        acc[key] = { date: key, incoming: 0, outgoing: 0 };
      }
      
      if (t.type === 'in') {
        acc[key].incoming += t.quantity;
      } else {
        acc[key].outgoing += t.quantity;
      }
      return acc;
    }, {});

    const chartData = Object.values(transactionData).sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
      <div className="space-y-8">
        <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} animate-fade-in-up`}>
          <BarChart3 className="inline-block w-8 h-8 mr-2 text-purple-500" />
          Analytics & Reporting
        </h2>

        <div className={`backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Transaction Flow (Daily)</h3>
            <select
              value={reportPeriod}
              onChange={(e) => setReportPeriod(e.target.value)}
              className={`p-2 border rounded-lg text-sm ${
                darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (Planned)</option>
              <option value="monthly">Monthly (Planned)</option>
            </select>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff7300" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ff7300" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="date" stroke={darkMode ? '#9ca3af' : '#6b7280'} />
              <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }}
              />
              <Area type="monotone" dataKey="incoming" stroke="#82ca9d" fillOpacity={1} fill="url(#colorIncoming)" />
              <Area type="monotone" dataKey="outgoing" stroke="#ff7300" fillOpacity={1} fill="url(#colorOutgoing)" />
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className={`backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
            darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
          }`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Urgent Attention</h3>
            <div className="space-y-4">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map(p => (
                  <div key={p.id} className="flex items-center gap-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-semibold text-red-500">{p.name}</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Only {p.quantity} left. Reorder needed!</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center bg-green-500/10 rounded-xl">
                  <p className="font-semibold text-green-500">All stock levels are safe!</p>
                </div>
              )}
            </div>
          </div>
          <div className={`backdrop-blur-xl rounded-3xl p-6 border animate-on-scroll ${
            darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/80 border-gray-200'
          }`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Expiring/Expired Items</h3>
            <div className="space-y-4">
              {expiringProducts.length > 0 || expiredProducts.length > 0 ? (
                [...expiringProducts, ...expiredProducts].map(p => {
                  const status = getExpiryStatus(p.expiryDate);
                  return (
                    <div key={p.id} className={`flex items-center gap-4 p-3 ${status.status === 'expired' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-orange-500/10 border-orange-500/30'} rounded-xl`}>
                      <Calendar className={`w-6 h-6 ${status.status === 'expired' ? 'text-yellow-500' : 'text-orange-500'} flex-shrink-0`} />
                      <div className="flex-1">
                        <p className={`font-semibold ${status.status === 'expired' ? 'text-yellow-500' : 'text-orange-500'}`}>{p.name}</p>
                        <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Expires on: {p.expiryDate}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center bg-blue-500/10 rounded-xl">
                  <p className="font-semibold text-blue-500">No immediate expiry concerns.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // Main Component Structure
  return (
    <div className={darkMode ? 'dark min-h-screen bg-gray-900 transition-colors duration-500' : 'min-h-screen bg-gray-50 transition-colors duration-500'}>
      <style jsx global>{`
        /* Global Styles for animation, assuming Tailwind CSS is used */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        @keyframes pulseSlow { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.4; } }
        @keyframes shimmer { 0% { background-position: -468px 0; } 100% { background-position: 468px 0; } }
        @keyframes progress { from { width: 0; } to { width: 100%; } }
        @keyframes toastSlideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes toastIconBounce { 0%, 20%, 50%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-5px); } 60% { transform: translateY(-3px); } }

        .animate-fade-in-up { opacity: 0; transform: translateY(20px); transition: opacity 0.5s ease-out, transform 0.5s ease-out; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulseSlow 4s infinite ease-in-out; }
        .shimmer {
          background: linear-gradient(to right, ${darkMode ? '#1f2937' : '#f0f0f0'} 8%, ${darkMode ? '#374151' : '#e0e0e0'} 18%, ${darkMode ? '#1f2937' : '#f0f0f0'} 33%);
          background-size: 800px 104px;
          position: relative;
        }
        .progress-bar { animation: progress 2s ease-out forwards; width: 0; }
        .toast-slide-in { animation: toastSlideIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; }
        .toast-icon-bounce { animation: toastIconBounce 0.8s ease-in-out; }
        .product-image-zoom { transition: transform 0.3s ease-in-out; }
        .ripple-button { position: relative; overflow: hidden; }
        .ripple-button:after {
          content: "";
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff 10%, transparent 10.01%);
          background-repeat: no-repeat;
          background-position: 50%;
          transform: scale(10, 10);
          opacity: 0;
          transition: transform 0.5s, opacity 1s;
        }
        .ripple-button:active:after {
          transform: scale(0, 0);
          opacity: 0.3;
          transition: 0s;
        }
        .hover-glow:hover {
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.5); /* Blue glow */
          transition: box-shadow 0.3s ease-in-out;
        }
        
        .gradient-text-animated {
          animation: text-clip 5s linear infinite;
        }

        @keyframes text-clip {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .floating-particle {
          animation: float 10s infinite alternate, fadeIn 3s ease-out;
        }

        .cursor-trail {
          pointer-events: none;
          transition: transform 0.1s linear, opacity 0.3s ease-out;
        }
      `}</style>
      
      {/* Custom Cursor Trail */}
      {cursorTrail.map((dot, index) => (
        <div
          key={dot.id}
          className="cursor-trail fixed w-3 h-3 rounded-full -translate-x-1/2 -translate-y-1/2 z-50 opacity-50"
          style={{
            left: dot.x,
            top: dot.y,
            opacity: 0.8 / (index + 1),
            transform: `translate(-50%, -50%) scale(${1 - index * 0.1})`,
            backgroundColor: darkMode ? 'rgba(59, 130, 246, 0.5)' : 'rgba(109, 40, 217, 0.5)',
            transitionDuration: `${0.1 + index * 0.02}s`
          }}
        />
      ))}

      {/* Sidebar/Navigation */}
      <nav className={`fixed top-0 left-0 h-full w-64 p-6 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-40 ${
        darkMode ? 'bg-gray-800/80 backdrop-blur-xl border-r border-gray-700' : 'bg-white/80 backdrop-blur-xl border-r border-gray-200'
      }`}>
        <div className="flex justify-between items-center mb-10">
          <div className="text-2xl font-black flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-500" />
            <span className={`gradient-text-animated bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent`}>InventoryPro</span>
          </div>
          <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(false)}>
            <X className={`w-6 h-6 ${darkMode ? 'text-white' : 'text-gray-900'}`} />
          </button>
        </div>
        
        <ul className="space-y-4">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'inventory', label: 'Inventory', icon: Package },
            { id: 'transactions', label: 'Transactions', icon: Zap },
            { id: 'reports', label: 'Reports', icon: BarChart3 },
          ].map(item => (
            <li key={item.id}>
              <button
                onClick={() => { handleTabChange(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-all duration-300 hover:scale-[1.03] ${
                  activeTab === item.id 
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50' 
                    : `${darkMode ? 'text-gray-300 hover:bg-gray-700/50' : 'text-gray-700 hover:bg-gray-100'}`
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
                {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className={`p-4 rounded-xl flex items-center justify-between ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Dark Mode</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-full transition-all duration-300 ${darkMode ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-800'}`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="md:ml-64 p-4 md:p-8 transition-all duration-500">
        
        {/* Header/Top Bar */}
        <header className={`sticky top-4 z-30 transition-shadow duration-300 rounded-3xl backdrop-blur-xl p-4 mb-8 flex items-center justify-between ${
          darkMode ? 'bg-gray-800/70 border border-gray-700 shadow-xl shadow-gray-900/50' : 'bg-white/70 border border-gray-200 shadow-lg'
        }`}>
          <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(true)}>
            <Menu className={`w-6 h-6 ${darkMode ? 'text-white' : 'text-gray-900'}`} />
          </button>
          <div className="relative flex-1 max-w-lg mx-4 md:mx-0">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Search products, transactions, or reports..."
              className={`w-full py-2 pl-10 pr-4 border rounded-full transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div className="flex items-center gap-4">
            <button className={`p-3 rounded-full transition-colors duration-200 ${
              darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
            }`}>
              <Bell className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <HeroSection />

        {/* Content Tabs */}
        <main className={`min-h-[600px] relative transition-all duration-500 ${tabTransitioning ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'}`}>
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'inventory' && <DashboardView />} {/* Reusing DashboardView for Inventory for simplicity of completion */}
          {activeTab === 'transactions' && <TransactionView />}
          {activeTab === 'reports' && <ReportsView />}
        </main>
      </div>

      {/* Toast Notifications Container */}
      <div className="fixed bottom-6 right-6 space-y-3 z-50">
        {toasts.map(toast => (
          <ToastNotification key={toast.id} toast={toast} />
        ))}
      </div>
    </div>
  );
};

// Export the component
export default EnhancedPremiumInventorySystem;