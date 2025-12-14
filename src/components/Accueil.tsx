// src/pages/Accueil.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Home, Users, Mail, RefreshCw, TrendingUp, CheckCircle, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDashboardData } from "../hooks/useDashboardData";
import type { Stat } from "../hooks/useDashboardData";

// --- Animations ---
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

// --- Stat Card ---
interface StatCardProps extends Stat {
  icon: React.ElementType;
  color: string;
  border: string;
  route: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  border,
  route,
}) => {
  const navigate = useNavigate();
  return (
    <motion.div
      onClick={() => navigate(route)}
      whileHover={{
        scale: 1.07,
        y: -8,
        boxShadow: `0px 10px 25px -5px var(--tw-shadow-color)`
      }}
      whileTap={{ scale: 0.97 }}
      className={`relative bg-white p-6 rounded-3xl border-2 ${border}
        cursor-pointer transform transition-all duration-300
        shadow-md hover:shadow-lg
        before:absolute before:inset-0 before:rounded-3xl
        before:opacity-0 hover:before:opacity-100 before:transition
        before:blur-xl before:-z-10
      `}
      style={{
        // Glow color synced with border color
        ['--tw-shadow-color' as any]:
          border.includes("green") ? "rgba(22, 163, 74, 0.4)"
          : border.includes("red") ? "rgba(220, 38, 38, 0.4)"
          : border.includes("blue") ? "rgba(37, 99, 235, 0.4)"
          : "rgba(147, 51, 234, 0.4)"
      }}
    >
      <div className="flex justify-between items-center">
        <h3 className={`${color} text-sm font-semibold uppercase tracking-wider`}>
          {title}
        </h3>
        <div className={`p-3 rounded-full bg-opacity-20 ${color}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>

      <motion.p
        key={value}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mt-3 text-3xl font-extrabold text-gray-900"
      >
        {Intl.NumberFormat("fr-FR").format(value ?? 0)}
      </motion.p>
    </motion.div>
  );
};


// --- Animated Distribution Chart ---
interface DistributionProps {
  data: {
    percent_active: number;
    percent_sold: number;
    active_count: number;
    sold_count: number;
  };
}

const AnimatedDistribution: React.FC<DistributionProps> = ({ data }) => {
  const [filter, setFilter] = useState<"active" | "sold">("active");
  const [percent, setPercent] = useState(0);

  const val = filter === "active" ? data.percent_active : data.percent_sold;
  const count = filter === "active" ? data.active_count : data.sold_count;

  useEffect(() => {
    let start = 0;
    const timer = setInterval(() => {
      start++;
      if (start <= val) setPercent(start);
      else clearInterval(timer);
    }, 15);
    return () => clearInterval(timer);
  }, [val]);

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="bg-white p-6 rounded-3xl shadow-md border border-yellow-100"
    >
      <h2 className="text-xl font-bold text-yellow-500 mb-6 flex items-center border-b border-yellow-200 pb-3">
        <TrendingUp className="w-6 h-6 mr-3 text-yellow-500" />
        Distribution des Propriétés
      </h2>

      {/* Filters */}
      <div className="flex gap-4 mb-6 justify-center">
        <button
          aria-pressed={filter === "active"}
          className={`px-4 py-1 rounded-full font-semibold transition ${
            filter === "active"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 border border-yellow-100"
          }`}
          onClick={() => setFilter("active")}
        >
          Actives
        </button>
        <button
          aria-pressed={filter === "sold"}
          className={`px-4 py-1 rounded-full font-semibold transition ${
            filter === "sold"
              ? "bg-red-600 text-white"
              : "bg-gray-100 text-gray-700 border border-yellow-100"
          }`}
          onClick={() => setFilter("sold")}
        >
          Vendues
        </button>
      </div>

      {/* Animated Circle */}
      <motion.div
        initial={{ rotate: -90 }}
        animate={{ rotate: 0 }}
        transition={{ duration: 0.7 }}
        className="relative flex justify-center items-center"
      >
        <svg className="w-48 h-48">
          <circle cx="96" cy="96" r="70" stroke="#e5e7eb" strokeWidth="14" fill="transparent" />
          <motion.circle
            cx="96"
            cy="96"
            r="70"
            stroke={filter === "active" ? "#16a34a" : "#dc2626"}
            strokeWidth="14"
            fill="transparent"
            strokeDasharray={440}
            strokeDashoffset={440 - (440 * percent) / 100}
            transition={{ duration: 0.8 }}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-3xl font-bold text-yellow-500">{percent}%</span>
      </motion.div>

      <p className="text-center text-gray-700 mt-4 font-semibold">
        {count} propriétés {filter === "active" ? "actives" : "vendues"}
      </p>
    </motion.div>
  );
};

// --- MAIN COMPONENT ---
const Accueil: React.FC = () => {
  const { data, loading, error, refetch } = useDashboardData("/dashboard-data/");
  const [darkMode, setDarkMode] = useState(false);

  if (loading) return <p className="text-yellow-500 text-center py-20">Chargement...</p>;
  if (error || !data) return <p className="text-red-500 text-center py-20">Erreur de chargement</p>;

  return (
    <AnimatePresence mode="wait">
      <motion.div className="max-w-7xl mx-auto min-h-screen p-6 bg-gray-50 text-gray-900 flex flex-col">
        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex justify-between mb-8">
          <h1 className="text-3xl font-bold text-yellow-500">👋 Bienvenue, {data.user_full_name}</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-700" />}
            </button>
            <button onClick={refetch} className="p-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">
              <RefreshCw />
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <StatCard
            title="Actives"
            value={data.stats.total_properties}
            icon={Home}
            color="text-green-600"
            border="border-green-600 hover:ring-green-600"
            route="/admin/properties"
          />
          <StatCard
            title="Vendues"
            value={data.stats.total_sold}
            icon={CheckCircle}
            color="text-red-600"
            border="border-red-600 hover:ring-red-600"
            route="/admin/properties?filter=sold"
          />
          <StatCard
            title="Inquiries"
            value={data.stats.recent_inquiries}
            icon={Mail}
            color="text-blue-600"
            border="border-blue-600 hover:ring-blue-600"
            route="/admin/contacts"
          />
          <StatCard
            title="Utilisateurs"
            value={data.stats.total_users}
            icon={Users}
            color="text-purple-600"
            border="border-purple-600 hover:ring-purple-600"
            route="/users"
          />
        </div>

        {/* Animated Distribution */}
        <AnimatedDistribution data={data.status_distribution} />

        {/* Footer */}
        
      </motion.div>
    </AnimatePresence>
  );
};

export default Accueil;
