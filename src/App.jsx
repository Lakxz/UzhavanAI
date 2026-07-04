import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bot, Cloud, Droplets, Leaf, MessageCircle, Moon, Sun, Tractor, Wheat, Sprout, Sparkles, TrendingUp, ShieldCheck, Phone, MapPin, Clock3, Trees } from 'lucide-react';
import axios from 'axios';

const stats = [];

const features = [
  { title: 'AI Crop Recommendation', icon: Sprout, text: 'Guidance tuned for climate, soil, budget, season, and water needs.' },
  { title: 'Disease Prediction', icon: ShieldCheck, text: 'Classify likely crop diseases from symptoms and treatment-ready guidance.' },
  { title: 'Fertilizer Guidance', icon: Leaf, text: 'Balance nutrients with organic, chemical, and microbial fertilizer suggestions.' },
  { title: 'Weather Insights', icon: Cloud, text: 'Plan irrigation, sowing, and harvest windows with weather-aware support.' },
  { title: 'Livestock Guidance', icon: Tractor, text: 'Design profitable dairy, goat, poultry, and fish systems with confidence.' },
  { title: 'Market Prices', icon: TrendingUp, text: 'Track crop demand, profit indicators, and market opportunities in real time.' },
];

const crops = [
  { name: 'Rice', soil: 'Clay Loam', climate: 'Humid', season: 'Kharif', harvest: '120 days', yield: '5.2 t/ha', revenue: '₹72,000', water: 'High', fertilizer: 'NPK + Zinc', disease: 'High', demand: 'Very High', profitability: '4.8/5' },
  { name: 'Tomato', soil: 'Loamy', climate: 'Warm', season: 'Rabi', harvest: '90 days', yield: '55 t/ha', revenue: '₹1,10,000', water: 'Moderate', fertilizer: 'Balanced NPK', disease: 'Moderate', demand: 'High', profitability: '4.7/5' },
  { name: 'Cotton', soil: 'Black Soil', climate: 'Dry', season: 'Kharif', harvest: '150 days', yield: '2.5 t/ha', revenue: '₹95,000', water: 'Low', fertilizer: 'Potash + Phosphorus', disease: 'Moderate', demand: 'High', profitability: '4.5/5' },
  { name: 'Groundnut', soil: 'Sandy Loam', climate: 'Warm', season: 'Kharif', harvest: '110 days', yield: '2.8 t/ha', revenue: '₹84,000', water: 'Moderate', fertilizer: 'Phosphorus + Sulfur', disease: 'Low', demand: 'High', profitability: '4.6/5' },
  { name: 'Wheat', soil: 'Loamy', climate: 'Cool', season: 'Rabi', harvest: '100 days', yield: '3.8 t/ha', revenue: '₹68,000', water: 'Moderate', fertilizer: 'Nitrogen + Potash', disease: 'Moderate', demand: 'High', profitability: '4.4/5' },
  { name: 'Maize', soil: 'Sandy Loam', climate: 'Warm', season: 'Summer', harvest: '85 days', yield: '4.8 t/ha', revenue: '₹72,000', water: 'Moderate', fertilizer: 'Nitrogen + Phosphorus', disease: 'Low', demand: 'High', profitability: '4.6/5' },
  { name: 'Onion', soil: 'Loamy', climate: 'Cool', season: 'Rabi', harvest: '120 days', yield: '30 t/ha', revenue: '₹1,00,000', water: 'Moderate', fertilizer: 'Balanced NPK', disease: 'Moderate', demand: 'Very High', profitability: '4.7/5' },
  { name: 'Sugarcane', soil: 'Black Soil', climate: 'Tropical', season: 'Spring', harvest: '320 days', yield: '85 t/ha', revenue: '₹1,20,000', water: 'High', fertilizer: 'NPK + Potash', disease: 'Low', demand: 'High', profitability: '4.9/5' },
  { name: 'Millet', soil: 'Red Soil', climate: 'Dry', season: 'Summer', harvest: '70 days', yield: '2.1 t/ha', revenue: '₹36,000', water: 'Low', fertilizer: 'Low NPK', disease: 'Low', demand: 'Moderate', profitability: '4.2/5' },
  { name: 'Banana', soil: 'Loamy', climate: 'Humid', season: 'Kharif', harvest: '300 days', yield: '35 t/ha', revenue: '₹1,40,000', water: 'High', fertilizer: 'NPK + Potash', disease: 'Moderate', demand: 'High', profitability: '4.8/5' },
  { name: 'Okra', soil: 'Loamy', climate: 'Warm', season: 'Summer', harvest: '50 days', yield: '12 t/ha', revenue: '₹55,000', water: 'Low', fertilizer: 'Balanced NPK', disease: 'Moderate', demand: 'High', profitability: '4.3/5' },
  { name: 'Pulses', soil: 'Red Soil', climate: 'Dry', season: 'Rabi', harvest: '90 days', yield: '1.2 t/ha', revenue: '₹48,000', water: 'Low', fertilizer: 'Low NPK', disease: 'Low', demand: 'Moderate', profitability: '4.1/5' },
];

const recommendations = [
  { crop: 'Cotton', reason: 'Best fit for black soil with moderate rainfall and a 5-month harvest window.', investment: '₹45,000', revenue: '₹95,000', time: '5 months', water: 'Low', fertilizer: 'Potash + Phosphorus', difficulty: 'Moderate' },
  { crop: 'Groundnut', reason: 'Performs well under warm climates with balanced rainfall and moderate input costs.', investment: '₹32,000', revenue: '₹84,000', time: '4 months', water: 'Moderate', fertilizer: 'Phosphorus + Sulfur', difficulty: 'Easy' },
  { crop: 'Maize', reason: 'Strong seasonal return for moderate rainfall, quick harvest, and flexible market demand.', investment: '₹28,000', revenue: '₹72,000', time: '3 months', water: 'Moderate', fertilizer: 'Nitrogen + Potash', difficulty: 'Easy' },
];

const tips = [
  { title: 'Daily Farming Tip', body: 'Inspect leaves and soil moisture early in the morning to catch stress before it spreads.', icon: Droplets },
  { title: 'Seasonal Tip', body: 'Use mulches during summer to preserve moisture and reduce evaporation losses.', icon: Wheat },
  { title: 'Soil Health', body: 'Rotate legumes with cereals to improve nitrogen balance and reduce disease pressure.', icon: Leaf },
  { title: 'Smart Irrigation', body: 'Install drip lines where possible to lower water waste and improve uniformity.', icon: Sparkles },
];

const resources = [
  { title: 'Agriculture Officers', phone: '+91 98765 43210', address: 'District Office, Coimbatore', hours: '8:30 AM - 6:00 PM', location: 'Coimbatore' },
  { title: 'Veterinary Doctors', phone: '+91 98234 56789', address: 'Animal Health Center, Madurai', hours: '9:00 AM - 5:00 PM', location: 'Madurai' },
  { title: 'Seed Vendors', phone: '+91 99456 77880', address: 'Greenfield Seed Market', hours: '7:00 AM - 8:00 PM', location: 'Tiruppur' },
];

const governmentSchemes = [
  { type: 'Central', title: 'PM-KISAN', description: 'Direct income support of ₹6,000 per year to eligible small and marginal farmers.', benefit: 'Helps cover seeds, fertilizer, and day-to-day farm needs.' },
  { type: 'Central', title: 'Pradhan Mantri Fasal Bima Yojana', description: 'Crop insurance for natural calamities, pests, and disease losses.', benefit: 'Reduces risk from floods, droughts, and erratic weather.' },
  { type: 'Central', title: 'Kisan Credit Card', description: 'Affordable short-term credit for crop, livestock, and farm input needs.', benefit: 'Easy access to working capital at lower interest rates.' },
  { type: 'Central', title: 'Soil Health Card', description: 'Free soil testing and nutrient recommendations for balanced fertilization.', benefit: 'Improves soil fertility and reduces overuse of fertilizer.' },
  { type: 'Central', title: 'PM-KUSUM', description: 'Subsidy support for solar pumps, solarization of agricultural feeders, and clean energy adoption.', benefit: 'Cuts irrigation costs and supports sustainable power use.' },
  { type: 'Central', title: 'e-NAM', description: 'Digital agricultural market platform for better price discovery and sale access.', benefit: 'Helps farmers reach wider buyers and compare market rates.' },
  { type: 'State', title: 'Tamil Nadu Support Programs', description: 'State-level support for drip irrigation, seed subsidy, crop insurance assistance, and allied farming.', benefit: 'Improves water use efficiency and encourages high-value cultivation.' },
  { type: 'State', title: 'Karnataka State Farm Support', description: 'State schemes focused on irrigation, horticulture, mechanization, and farmer welfare.', benefit: 'Strengthens resilience for dryland and rainfed farming.' },
  { type: 'State', title: 'Telangana Rythu Support', description: 'Farmer support through investment assistance, input support, and crop-focused welfare schemes.', benefit: 'Improves farm planning and reduces input burden for growers.' },
  { type: 'State', title: 'Maharashtra Farmer Welfare Schemes', description: 'State aid for irrigation, crop loans, and farmer welfare linked to local agriculture needs.', benefit: 'Supports both food crops and horticulture with local flexibility.' },
];

const marketData = [
  { crop: 'Rice', today: '₹2,250/q', yesterday: '₹2,180/q', weekly: '+5.2%', monthly: '+8.1%', profit: 'Positive' },
  { crop: 'Tomato', today: '₹1,850/q', yesterday: '₹1,780/q', weekly: '+4.1%', monthly: '+6.9%', profit: 'Positive' },
  { crop: 'Onion', today: '₹2,100/q', yesterday: '₹2,070/q', weekly: '+2.3%', monthly: '+3.8%', profit: 'Stable' },
  { crop: 'Cotton', today: '₹6,900/q', yesterday: '₹6,720/q', weekly: '+2.6%', monthly: '+5.4%', profit: 'Positive' },
];

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hello! I am Uzhavan AI. I can help with crop recommendations, fertilizers, livestock advice, and simple farm questions.', time: 'Just now' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendationInputs, setRecommendationInputs] = useState({ soil: 'Black Soil', rainfall: 'Moderate', season: 'Summer', budget: '50000', landSize: '3' });
  const [submittedRecommendation, setSubmittedRecommendation] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { from: 'user', text: input, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api/chat', { message: input });
      const botMessage = { from: 'bot', text: response.data.reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [...prev, { from: 'bot', text: 'The assistant is offline. Please try again shortly.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedQuestions = useMemo(() => [
    'Hello',
    'Thank you',
    'What can you do?',
    'Recommend crops for black soil',
    'What fertilizer suits tomato?',
    'How do I start goat farming?',
  ], []);

  const handleRecommendationSubmit = (event) => {
    event.preventDefault();
    setSubmittedRecommendation(recommendationInputs);
  };

  const activeRecommendation = submittedRecommendation || recommendationInputs;

  const recommendedCrops = useMemo(() => {
    const { soil, rainfall, season, budget, landSize } = activeRecommendation;
    const budgetValue = Number(budget);
    const landValue = Number(landSize);
    const crops = [];

    if (soil === 'Black Soil') {
      crops.push({ crop: 'Cotton', reason: 'Black soil supports cotton well with moderate rainfall and a 5-month cycle.', investment: '₹45,000', revenue: '₹95,000', water: 'Low' });
      crops.push({ crop: 'Groundnut', reason: 'Groundnut fits warm black soil and keeps input costs moderate.', investment: '₹32,000', revenue: '₹84,000', water: 'Moderate' });
    }

    if (soil === 'Clay Loam' || soil === 'Loamy') {
      crops.push({ crop: 'Rice', reason: 'Clay loam keeps moisture steady for paddy and improves water retention.', investment: '₹38,000', revenue: '₹72,000', water: 'High' });
    }

    if (season === 'Summer') {
      crops.push({ crop: 'Sorghum', reason: 'Summer conditions suit sorghum because it tolerates heat and lower water use.', investment: '₹22,000', revenue: '₹58,000', water: 'Low' });
    }

    if (season === 'Winter') {
      crops.push({ crop: 'Wheat', reason: 'Winter is ideal for wheat and helps secure strong seasonal demand.', investment: '₹30,000', revenue: '₹76,000', water: 'Moderate' });
    }

    if (season === 'Spring') {
      crops.push({ crop: 'Sugarcane', reason: 'Spring planting supports cane growth and strong long-term returns.', investment: '₹70,000', revenue: '₹1,20,000', water: 'High' });
    }

    if (season === 'Autumn') {
      crops.push({ crop: 'Maize', reason: 'Autumn works well for maize and provides a faster turnover cycle.', investment: '₹26,000', revenue: '₹68,000', water: 'Moderate' });
    }

    if (rainfall === 'Moderate' && budgetValue >= 30000) {
      crops.push({ crop: 'Maize', reason: 'Moderate rainfall and a short cycle make maize a strong option for quick returns.', investment: '₹28,000', revenue: '₹72,000', water: 'Moderate' });
    }

    if (landValue >= 5 && budgetValue >= 60000) {
      crops.push({ crop: 'Sugarcane', reason: 'Larger farms with stronger budgets can benefit from sugarcane and steady demand.', investment: '₹80,000', revenue: '₹1,30,000', water: 'High' });
    }

    if (crops.length === 0) {
      crops.push({ crop: 'Maize', reason: 'A practical starter crop when the budget is modest and the season is flexible.', investment: '₹24,000', revenue: '₹68,000', water: 'Moderate' });
    }

    return crops.slice(0, 3);
  }, [activeRecommendation]);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[linear-gradient(135deg,#f8fff9_0%,#eefcf4_100%)] text-slate-900'}`}>
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b ${darkMode ? 'border-white/10 bg-slate-950/70' : 'border-emerald-100/80 bg-white/60'}`}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-gradient-to-br from-emerald-500 to-lime-400 p-2 shadow-lg">
              <Sprout className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-lg font-semibold">Uzhavan AI</p>
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-600">Smart Agriculture</p>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-sm font-medium md:flex">
            {['Home', 'Crop Library', 'Recommendation', 'Fertilizers', 'Livestock', 'Government Schemes', 'Resources', 'Contact'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} className="transition hover:text-emerald-600">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setDarkMode((prev) => !prev)} className={`rounded-full p-2 transition ${darkMode ? 'bg-slate-800 text-amber-300' : 'bg-emerald-100 text-emerald-700'}`}>
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="rounded-full border border-emerald-400/40 bg-white/70 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm backdrop-blur">Login</button>
          </div>
        </nav>
      </header>

      <main>
        <section id="home" className="relative overflow-hidden px-6 py-20 lg:px-8 lg:py-28">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute left-[-10%] top-8 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="absolute right-[-10%] top-16 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/40 to-transparent" />
            <motion.div animate={{ y: [0, -10, 0], x: [0, 10, 0] }} transition={{ duration: 12, repeat: Infinity }} className="absolute left-8 top-20 text-emerald-500/70">
              <Leaf className="h-10 w-10" />
            </motion.div>
            <motion.div animate={{ x: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity }} className="absolute right-10 top-24 text-sky-500/70">
              <Cloud className="h-10 w-10" />
            </motion.div>
            <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 10, repeat: Infinity }} className="absolute bottom-8 right-10 h-24 w-24 rounded-full bg-amber-300/30 blur-2xl" />
          </div>
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                <Sparkles className="h-4 w-4" /> Future-ready farm intelligence
              </div>
              <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
                Empowering Farmers with Artificial Intelligence
              </h1>
              <p className={`mt-6 max-w-2xl text-lg leading-8 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Get crop recommendations, disease prediction, fertilizer guidance, market insights, and personalized farming assistance from one premium platform.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button className="rounded-full bg-gradient-to-r from-emerald-600 to-lime-500 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:scale-105">Get Started</button>
                <button onClick={() => setChatOpen(true)} className="rounded-full border border-emerald-400/30 bg-white/70 px-6 py-3 font-semibold text-emerald-700 backdrop-blur transition hover:scale-105">Talk to Uzhavan AI</button>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className={`rounded-[2rem] border p-6 shadow-2xl backdrop-blur-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-white/70 bg-white/70'}`}>
              <div className="relative overflow-hidden rounded-[1.5rem] border border-emerald-200/50 bg-gradient-to-br from-emerald-500 via-lime-400 to-sky-400 p-8 text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.3),transparent_40%)]" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-white/80">Live Intelligence</p>
                    <h2 className="mt-2 text-2xl font-semibold">Your AI Farming Assistant</h2>
                  </div>
                  <div className="rounded-full bg-white/20 p-3">
                    <Trees className="h-8 w-8" />
                  </div>
                </div>
                <div className="mt-8 rounded-2xl bg-white/20 p-5 backdrop-blur">
                  <p className="text-sm uppercase tracking-[0.25em] text-white/80">Uzhavan AI</p>
                  <p className="mt-2 text-xl font-semibold">A smart companion for modern farming</p>
                  <p className="mt-3 text-sm leading-6 text-white/85">
                    Uzhavan AI brings crop guidance, fertilizer support, disease insights, and practical farming advice together in one intelligent platform for farmers and agri-entrepreneurs.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {stats.map((stat, index) => (
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.1 }} key={stat.label} className={`rounded-3xl border p-6 text-center shadow-lg backdrop-blur ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/70'}`}>
              <p className="text-3xl font-semibold text-emerald-600">{stat.value}</p>
              <p className={`mt-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{stat.label}</p>
            </motion.div>
          ))}
        </section>

        <section id="crop-library" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Crop Library</p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Curated crops for every climate</h2>
            </div>
            <button className="hidden rounded-full border border-emerald-300/50 bg-white/70 px-4 py-2 text-sm font-semibold text-emerald-700 md:block">View all crops</button>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {crops.map((crop, index) => (
              <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: index * 0.05 }} key={crop.name} className={`rounded-[1.5rem] border p-4 shadow-lg transition hover:-translate-y-1 hover:shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-emerald-600">{crop.season}</p>
                    <h3 className="mt-1 text-lg font-semibold">{crop.name}</h3>
                  </div>
                  <div className="rounded-full bg-gradient-to-br from-emerald-500 to-lime-400 p-2 text-white">
                    <Wheat className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className={`rounded-2xl p-2 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Soil</p>
                    <p className="mt-1 font-medium">{crop.soil}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Revenue</span>
                    <span className="font-semibold">{crop.revenue}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Water</span>
                    <span className="font-semibold">{crop.water}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Profit</span>
                    <span className="font-semibold">{crop.profitability}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section id="recommendation" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="rounded-[2rem] border border-emerald-200/50 bg-gradient-to-br from-emerald-600 via-emerald-500 to-sky-500 p-8 text-white shadow-2xl">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/80">Crop Recommendation</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Rule-based crop engine for confident decisions</h2>
              <p className="mt-4 text-lg text-white/80">Based on soil, climate, rainfall, land size, budget, and harvest duration, Uzhavan AI recommends practical crop options with projected profitability.</p>
            </div>
            <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
              <form onSubmit={handleRecommendationSubmit} className="rounded-[1.5rem] bg-white/15 p-5 backdrop-blur">
                <h3 className="text-xl font-semibold">Quick Recommendation</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <label className="block">
                    <span className="mb-1 block text-white/80">Soil Type</span>
                    <select value={recommendationInputs.soil} onChange={(e) => setRecommendationInputs((prev) => ({ ...prev, soil: e.target.value }))} className="w-full rounded-2xl border border-white/20 bg-white/90 px-3 py-2 text-slate-700 outline-none">
                      <option>Black Soil</option>
                      <option>Clay Loam</option>
                      <option>Loamy</option>
                      <option>Sandy Loam</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-white/80">Rainfall</span>
                    <select value={recommendationInputs.rainfall} onChange={(e) => setRecommendationInputs((prev) => ({ ...prev, rainfall: e.target.value }))} className="w-full rounded-2xl border border-white/20 bg-white/90 px-3 py-2 text-slate-700 outline-none">
                      <option>Low</option>
                      <option>Moderate</option>
                      <option>High</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-white/80">Season</span>
                    <select value={recommendationInputs.season} onChange={(e) => setRecommendationInputs((prev) => ({ ...prev, season: e.target.value }))} className="w-full rounded-2xl border border-white/20 bg-white/90 px-3 py-2 text-slate-700 outline-none">
                      <option>Summer</option>
                      <option>Winter</option>
                      <option>Spring</option>
                      <option>Autumn</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-white/80">Budget (₹)</span>
                    <input value={recommendationInputs.budget} onChange={(e) => setRecommendationInputs((prev) => ({ ...prev, budget: e.target.value }))} className="w-full rounded-2xl border border-white/20 bg-white/90 px-3 py-2 text-slate-700 outline-none" type="number" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-white/80">Land Size (acres)</span>
                    <input value={recommendationInputs.landSize} onChange={(e) => setRecommendationInputs((prev) => ({ ...prev, landSize: e.target.value }))} className="w-full rounded-2xl border border-white/20 bg-white/90 px-3 py-2 text-slate-700 outline-none" type="number" />
                  </label>
                </div>
                <button type="submit" className="mt-5 w-full rounded-2xl bg-white px-4 py-3 font-semibold text-emerald-700 shadow-lg transition hover:scale-[1.01]">Recommend</button>
              </form>
              <div className="grid gap-4">
                {!submittedRecommendation ? (
                  <div className="rounded-[1.5rem] bg-white/15 p-5 backdrop-blur">
                    <h3 className="text-xl font-semibold">Recommendations will appear here</h3>
                    <p className="mt-3 text-sm text-white/80">Choose your farm details and submit to get crop suggestions tailored to your season, soil, rainfall, budget, and land size.</p>
                  </div>
                ) : (
                  recommendedCrops.map((item) => (
                    <div key={item.crop} className="rounded-[1.5rem] bg-white/15 p-5 backdrop-blur">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold">{item.crop}</h3>
                        <Leaf className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm text-white/80">{item.reason}</p>
                      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                        <p>Investment: {item.investment}</p>
                        <p>Revenue: {item.revenue}</p>
                        <p>Water: {item.water}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="disease-prediction" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <motion.div initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className={`rounded-[2rem] border p-8 shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Disease Prediction</p>
              <h2 className="mt-3 text-3xl font-semibold">Diagnose crop issues with confidence</h2>
              <p className={`mt-4 text-lg leading-8 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Choose the crop, symptoms, leaf color, stem condition, and fruit condition to receive an intelligent prediction with diagnostics and treatment steps.</p>
              <div className="mt-8 space-y-4">
                {['Crop', 'Symptoms', 'Leaf Color', 'Stem Condition', 'Fruit Condition'].map((field) => (
                  <div key={field} className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                    <p className="text-sm font-semibold">{field}</p>
                    <p className={`mt-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Select or describe this input to refine the model response.</p>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className={`rounded-[2rem] border p-8 shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
              <div className="rounded-[1.5rem] bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white">
                <p className="text-sm uppercase tracking-[0.3em] text-white/80">Likely disease</p>
                <h3 className="mt-2 text-2xl font-semibold">Early Blight</h3>
                <p className="mt-3 text-sm text-white/80">Confidence: 87%</p>
              </div>
              <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                <div className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                  <p className="font-semibold">Symptoms</p>
                  <p className="mt-2">Dark brown patches on leaves and concentric circles.</p>
                </div>
                <div className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                  <p className="font-semibold">Causes</p>
                  <p className="mt-2">Warm humid weather and poor airflow around the canopy.</p>
                </div>
                <div className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                  <p className="font-semibold">Treatment</p>
                  <p className="mt-2">Prune infected leaves and improve spacing for air circulation.</p>
                </div>
                <div className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                  <p className="font-semibold">Prevention</p>
                  <p className="mt-2">Use disease-resistant seeds and avoid overhead watering.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="fertilizers" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { title: 'Organic Fertilizers', purpose: 'Improve soil health and microbial life.', crops: 'Tomato, Paddy, Vegetables', method: 'Compost and manure application', advantages: 'Eco-friendly and safe', disadvantages: 'Slow release', safety: 'Wear gloves and avoid direct exposure' },
              { title: 'Chemical Fertilizers', purpose: 'Deliver fast nutrient response for high demand crops.', crops: 'Maize, Cotton, Sugarcane', method: 'Soil dressing and foliar spraying', advantages: 'Rapid results', disadvantages: 'Overuse can harm soil', safety: 'Follow dosage and storage instructions' },
              { title: 'Bio Fertilizers', purpose: 'Boost nitrogen fixation and root activity.', crops: 'Groundnut, Pulses, Rice', method: 'Seed treatment and root application', advantages: 'Long-term soil benefit', disadvantages: 'Less immediate effect', safety: 'Store in cool shade and apply promptly' },
            ].map((item) => (
              <div key={item.title} className={`rounded-[2rem] border p-6 shadow-lg ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className={`mt-3 text-sm leading-7 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{item.purpose}</p>
                <div className="mt-4 space-y-2 text-sm">
                  <p><span className="font-semibold">Suitable crops:</span> {item.crops}</p>
                  <p><span className="font-semibold">Application:</span> {item.method}</p>
                  <p><span className="font-semibold">Advantages:</span> {item.advantages}</p>
                  <p><span className="font-semibold">Disadvantages:</span> {item.disadvantages}</p>
                  <p><span className="font-semibold">Safety:</span> {item.safety}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="livestock" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { title: 'Cow Farming', investment: '₹8–12 lakh', profit: 'High', feeding: 'Green fodder, silage, calcium supplements', vaccines: 'FMD, HS, BQ', diseases: 'Mastitis, Foot and Mouth', housing: 'Ventilated shed with clean water', tips: 'Maintain milk records and hygiene.' },
              { title: 'Goat Farming', investment: '₹1.5–3 lakh', profit: 'Fast payback', feeding: 'Browse, concentrate feed, mineral mix', vaccines: 'ET, PPR', diseases: 'Pneumonia, diarrhea', housing: 'Raised floor and dry bedding', tips: 'Separate sick animals and keep fodder dry.' },
              { title: 'Hen Farming', investment: '₹2–4 lakh', profit: 'Consistent', feeding: 'Layer feed, grit, clean water', vaccines: 'Newcastle, Marek', diseases: 'Coccidiosis, respiratory infection', housing: 'Deep litter or cage system', tips: 'Maintain temperature and ventilation.' },
              { title: 'Fish Farming', investment: '₹3–6 lakh', profit: 'Strong seasonal', feeding: 'Commercial pellets and live feed', vaccines: 'Disease control via pond hygiene', diseases: 'Tail rot, gill infection', housing: 'Pond aeration and filtration', tips: 'Monitor dissolved oxygen every day.' },
            ].map((item) => (
              <div key={item.title} className={`rounded-[2rem] border p-6 shadow-lg ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <div className="mt-4 grid gap-2 text-sm">
                  <p><span className="font-semibold">Required investment:</span> {item.investment}</p>
                  <p><span className="font-semibold">Profit potential:</span> {item.profit}</p>
                  <p><span className="font-semibold">Feeding schedule:</span> {item.feeding}</p>
                  <p><span className="font-semibold">Vaccination schedule:</span> {item.vaccines}</p>
                  <p><span className="font-semibold">Common diseases:</span> {item.diseases}</p>
                  <p><span className="font-semibold">Housing:</span> {item.housing}</p>
                  <p><span className="font-semibold">Business tips:</span> {item.tips}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className={`rounded-[2rem] border p-8 shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Farming Tips</p>
              <h2 className="mt-3 text-3xl font-semibold">Short, practical guidance for every season</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {tips.map((tip) => {
                  const Icon = tip.icon;
                  return (
                    <div key={tip.title} className={`rounded-[1.5rem] p-5 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                      <div className="flex items-center gap-2 text-emerald-600"><Icon className="h-4 w-4" /><p className="font-semibold">{tip.title}</p></div>
                      <p className={`mt-3 text-sm leading-7 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{tip.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className={`rounded-[2rem] border p-8 shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Market Information</p>
              <h2 className="mt-3 text-3xl font-semibold">Daily price movement at a glance</h2>
              <div className="mt-8 space-y-4">
                {marketData.map((item) => (
                  <div key={item.crop} className={`rounded-[1.5rem] p-4 ${darkMode ? 'bg-slate-800/70' : 'bg-emerald-50/80'}`}>
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{item.crop}</p>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{item.profit}</span>
                    </div>
                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <p>Today: {item.today}</p>
                      <p>Yesterday: {item.yesterday}</p>
                      <p>Weekly trend: {item.weekly}</p>
                      <p>Monthly trend: {item.monthly}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="government-schemes" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Government Schemes</p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Central and state farmer support programs</h2>
            </div>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {governmentSchemes.map((scheme) => (
              <div key={`${scheme.type}-${scheme.title}`} className={`rounded-[2rem] border p-6 shadow-lg ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold">{scheme.title}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${scheme.type === 'Central' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>{scheme.type}</span>
                </div>
                <p className={`mt-4 text-sm leading-7 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{scheme.description}</p>
                <p className={`mt-3 text-sm font-medium ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Benefit: {scheme.benefit}</p>
              </div>
            ))}
          </div>
          <div className={`mt-6 rounded-[2rem] border p-6 text-sm ${darkMode ? 'border-white/10 bg-slate-900/70 text-slate-300' : 'border-emerald-100 bg-emerald-50/80 text-slate-700'}`}>
            <p className="font-semibold">Note:</p>
            <p className="mt-2">Eligibility, subsidy amounts, and application windows can change by state and season. Farmers should confirm the latest details with the local agriculture department or official portal before applying.</p>
          </div>
        </section>

        <section id="resources" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {resources.map((resource) => (
              <div key={resource.title} className={`rounded-[2rem] border p-6 shadow-lg ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
                <h3 className="text-xl font-semibold">{resource.title}</h3>
                <div className="mt-5 space-y-3 text-sm">
                  <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-600" /> {resource.phone}</p>
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-600" /> {resource.address}</p>
                  <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-emerald-600" /> {resource.hours}</p>
                  <p className="font-semibold">Location: {resource.location}</p>
                </div>
                <button className="mt-6 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Call now</button>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className={`rounded-[2rem] border p-8 shadow-xl ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-emerald-100 bg-white/80'}`}>
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Contact</p>
                <h2 className="mt-3 text-3xl font-semibold">Partner with Uzhavan AI</h2>
                <p className={`mt-4 text-lg leading-8 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Bring AI-driven guidance to your farm, your cooperative, or your agritech initiative.</p>
                <div className="mt-6 space-y-3 text-sm">
                  <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-600" /> +91 98765 43210</p>
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-600" /> Chennai, India</p>
                </div>
              </div>
              <form className="space-y-4">
                <input className={`w-full rounded-2xl border px-4 py-3 outline-none ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-emerald-100 bg-emerald-50/70'}`} placeholder="Your name" />
                <input className={`w-full rounded-2xl border px-4 py-3 outline-none ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-emerald-100 bg-emerald-50/70'}`} placeholder="Email address" />
                <textarea className={`min-h-32 w-full rounded-2xl border px-4 py-3 outline-none ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-emerald-100 bg-emerald-50/70'}`} placeholder="Tell us about your farming goals" />
                <button className="rounded-full bg-gradient-to-r from-emerald-600 to-lime-500 px-6 py-3 font-semibold text-white">Send message</button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className={`border-t px-6 py-8 text-sm ${darkMode ? 'border-white/10 bg-slate-950/80' : 'border-emerald-100 bg-white/70'}`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold">Uzhavan AI</p>
            <p className={`mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>Premium AI-powered support for modern agriculture.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href="#home" className="transition hover:text-emerald-600">Home</a>
            <a href="#resources" className="transition hover:text-emerald-600">Resources</a>
            <a href="#contact" className="transition hover:text-emerald-600">Contact</a>
            <a href="#" className="transition hover:text-emerald-600">Privacy</a>
          </div>
        </div>
      </footer>

      <button onClick={() => setChatOpen((prev) => !prev)} className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-emerald-600 to-lime-500 p-4 text-white shadow-2xl shadow-emerald-500/30 transition hover:scale-105">
        <Trees className="h-6 w-6" />
      </button>

      <AnimatePresence>
        {chatOpen && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-24 right-6 z-50 w-[min(92vw,380px)] overflow-hidden rounded-[2rem] border border-emerald-200/50 bg-white/85 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/85">
            <div className={`flex items-center justify-between border-b px-4 py-3 ${darkMode ? 'border-white/10' : 'border-emerald-100'}`}>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-gradient-to-br from-emerald-600 to-lime-400 p-2 text-white">
                  <Trees className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">UZHAVAN AI</p>
                  <p className="text-xs text-emerald-600">Online • Smart farming assistant</p>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
            </div>
            <div className="flex h-80 flex-col gap-3 overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(20,83,45,0.08),transparent_40%)] p-4">
              {messages.map((message, index) => (
                <div key={`${message.time}-${index}`} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.from === 'user' ? 'ml-auto bg-emerald-600 text-white' : `${darkMode ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-700'} border ${darkMode ? 'border-slate-700' : 'border-emerald-100'}`}`}>
                  <p>{message.text}</p>
                  <p className={`mt-1 text-[10px] ${message.from === 'user' ? 'text-emerald-100' : darkMode ? 'text-slate-400' : 'text-slate-400'}`}>{message.time}</p>
                </div>
              ))}
              {loading && (
                <div className={`max-w-[85%] rounded-2xl border px-3 py-2 text-sm ${darkMode ? 'border-slate-700 bg-slate-800 text-slate-100' : 'border-emerald-100 bg-white text-slate-700'}`}>
                  <p className="animate-pulse">Uzhavan AI is thinking…</p>
                </div>
              )}
            </div>
            <div className="border-t p-3">
              <div className="mb-2 flex flex-wrap gap-2">
                {suggestedQuestions.map((question) => (
                  <button key={question} onClick={() => { setInput(question); }} className={`rounded-full px-3 py-1 text-xs ${darkMode ? 'bg-slate-800 text-slate-200' : 'bg-emerald-50 text-emerald-700'}`}>{question}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} className={`flex-1 rounded-full border px-3 py-2 text-sm outline-none ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-emerald-100 bg-emerald-50/70'}`} placeholder="Ask about farming" />
                <button onClick={sendMessage} className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Send</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
