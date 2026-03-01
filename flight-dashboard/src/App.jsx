import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
  Plane, Clock, AlertTriangle, Route, TrendingUp, Filter, Search,
  Menu, X, LayoutDashboard, BarChart3, Map, Settings, Bell,
  LogOut, LogIn, Database, List, CheckCircle, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import flightData from './data.json';

const COLORS = ['#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe'];

// Metric Card Component
const MetricCard = ({ title, value, icon: Icon, color, trend }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
        <Icon size={24} />
      </div>
      {trend && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
  </motion.div>
);

// Login Component
const LoginView = ({ onLogin }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100"
    >
      <div className="flex flex-col items-center mb-8">
        <div className="bg-sky-500 p-4 rounded-2xl mb-4 shadow-lg shadow-sky-200">
          <Plane className="text-white" size={32} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">SkyFlow</h1>
        <p className="text-gray-500 mt-2 text-center">Enter your credentials to access flight intelligence</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" placeholder="admin@skyflow.com" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all" />
        </div>
        <button
          onClick={onLogin}
          className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-100 transition-all transform active:scale-95"
        >
          Sign In
        </button>
      </div>
    </motion.div>
  </div>
);

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAirline, setFilterAirline] = useState('All');

  const pieData = useMemo(() => Object.entries(flightData.delay_reasons).map(([name, value]) => ({ name, value })), []);
  const topAirlines = useMemo(() => flightData.airline_performance
    .sort((a, b) => b.flights - a.flights)
    .slice(0, 8), []);

  const filteredFlights = useMemo(() => {
    return flightData.flights_detail.filter(flight => {
      const matchesSearch = flight.ORIGIN.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flight.DEST.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flight.AIRLINE.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAirline = filterAirline === 'All' || flight.AIRLINE === filterAirline;
      return matchesSearch && matchesAirline;
    });
  }, [searchQuery, filterAirline]);

  const uniqueAirlines = ['All', ...new Set(flightData.flights_detail.map(f => f.AIRLINE))];

  if (!isLoggedIn) {
    return <LoginView onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col p-6 space-y-8 md:sticky md:top-0 md:h-screen z-10 transition-all">
        <div className="flex items-center space-x-3 px-2">
          <div className="bg-sky-500 p-2 rounded-xl shadow-md shadow-sky-100">
            <Plane className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">SkyFlow</h1>
        </div>

        <nav className="flex-1 space-y-1.5">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'flights', icon: List, label: 'Flight List' },
            { id: 'datasets', icon: Database, label: 'Add Dataset' },
            { id: 'settings', icon: Settings, label: 'Settings' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id
                  ? 'bg-sky-50 text-sky-600 border border-sky-100'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-sky-600' : 'text-gray-400 group-hover:text-gray-600'} />
              <span className="font-semibold">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-gray-100">
          <button
            onClick={() => setIsLoggedIn(false)}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut size={20} />
            <span className="font-semibold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 w-full overflow-hidden bg-white md:bg-gray-50">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-200 px-6 md:px-10 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-gray-900 capitalize italic">{activeTab.replace('-', ' ')}</h2>
            <div className="h-6 w-px bg-gray-200 hidden md:block"></div>
            <p className="text-gray-500 text-sm hidden lg:block font-medium">Updated 2 minutes ago</p>
          </div>
          <div className="flex items-center space-x-4 md:space-x-6">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Global search..."
                className="bg-gray-100 border-none rounded-2xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-sky-500/20 w-48 lg:w-64 transition-all outline-none text-gray-700"
              />
            </div>
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center space-x-3 pl-2 md:border-l md:border-gray-200">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-gray-900">Nandi K.</p>
                <p className="text-xs text-gray-500">System Admin</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-600 font-bold overflow-hidden">
                NK
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable View Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-7xl mx-auto space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-8"
                >
                  {/* KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <MetricCard title="Total Flights" value={flightData.total_flights.toLocaleString()} icon={Plane} color="sky" trend={4.2} />
                    <MetricCard title="Avg Arrival Delay" value={`${flightData.monthly_trends[0].avg_delay.toFixed(1)}m`} icon={Clock} color="amber" trend={-2.1} />
                    <MetricCard title="Cancellation Rate" value={`${(flightData.cancellation_rate * 100).toFixed(2)}%`} icon={AlertTriangle} color="red" trend={0.5} />
                    <MetricCard title="Top Route" value={flightData.top_routes[0].route} icon={Route} color="indigo" />
                  </div>

                  {/* Main Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white border border-gray-200 p-8 rounded-3xl shadow-sm">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">Flight Volume Trends</h3>
                          <p className="text-sm text-gray-500">Monthly breakdown of airline operations</p>
                        </div>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                          <button className="px-3 py-1.5 text-xs font-bold bg-white text-sky-600 rounded-lg shadow-sm">Volume</button>
                          <button className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-900">Delays</button>
                        </div>
                      </div>
                      <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={flightData.monthly_trends}>
                            <defs>
                              <linearGradient id="colorFlights" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#fff', border: '1px solid #f1f5f9', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}
                            />
                            <Area type="monotone" dataKey="flights" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorFlights)" strokeWidth={3} dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-4 bg-white border border-gray-200 p-8 rounded-3xl shadow-sm">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Delay Reasons</h3>
                      <p className="text-sm text-gray-500 mb-6">Distribution of incident factors</p>
                      <div className="h-[250px] flex items-center justify-center relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={70}
                              outerRadius={95}
                              paddingAngle={8}
                              dataKey="value"
                            >
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-3xl font-bold text-gray-900 font-mono">100%</span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Calculated</span>
                        </div>
                      </div>
                      <div className="mt-8 space-y-3">
                        {pieData.map((entry, index) => (
                          <div key={entry.name} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                              <span className="text-sm font-semibold text-gray-600">{entry.name}</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">{((entry.value / pieData.reduce((a, b) => a + b.value, 0)) * 100).toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Top Airlines List */}
                  <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Market Share & Reliability</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {topAirlines.map(airline => (
                        <div key={airline.name} className="p-5 border border-gray-100 rounded-2xl hover:border-sky-100 hover:bg-sky-50 transition-all cursor-default">
                          <p className="text-xs font-bold text-sky-500 uppercase tracking-wider mb-2">{airline.flights.toLocaleString()} Flights</p>
                          <h4 className="font-bold text-gray-900 line-clamp-1">{airline.name}</h4>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="text-xs text-gray-400 font-medium">Delay Rate</span>
                            <span className={`text-sm font-bold ${airline.delay_rate > 0.3 ? 'text-red-500' : 'text-green-500'}`}>
                              {(airline.delay_rate * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                            <div className={`h-full rounded-full ${airline.delay_rate > 0.3 ? 'bg-red-400' : 'bg-green-400'}`} style={{ width: `${(1 - airline.delay_rate) * 100}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'flights' && (
                <motion.div
                  key="flights"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden min-h-[600px] flex flex-col">
                    <div className="p-8 border-b border-gray-100">
                      <h3 className="text-2xl font-bold text-gray-900 mb-6">Flight Intelligence Repository</h3>
                      <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                          <input
                            type="text"
                            placeholder="Search by Origin, Destination, or Airline..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                          />
                        </div>
                        <div className="flex items-center space-x-3">
                          <Filter size={20} className="text-gray-400" />
                          <select
                            value={filterAirline}
                            onChange={(e) => setFilterAirline(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-2xl px-6 py-3 outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-semibold text-gray-700"
                          >
                            {uniqueAirlines.map(a => <option key={a} value={a}>{a}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 text-gray-400 uppercase text-[11px] font-black tracking-widest border-b border-gray-100">
                          <tr>
                            <th className="px-8 py-4">Date</th>
                            <th className="px-8 py-4">Airline</th>
                            <th className="px-8 py-4">Origin</th>
                            <th className="px-8 py-4">Dest</th>
                            <th className="px-8 py-4">Delay</th>
                            <th className="px-8 py-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filteredFlights.length > 0 ? filteredFlights.map((flight, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 transition-colors group">
                              <td className="px-8 py-5 font-medium text-gray-600 whitespace-nowrap">{flight.FL_DATE}</td>
                              <td className="px-8 py-5">
                                <span className="font-bold text-gray-900 group-hover:text-sky-600 transition-colors uppercase">{flight.AIRLINE_CODE}</span>
                                <p className="text-xs text-gray-400 font-medium truncate w-32">{flight.AIRLINE}</p>
                              </td>
                              <td className="px-8 py-5 font-semibold text-gray-700">{flight.ORIGIN}</td>
                              <td className="px-8 py-5 font-semibold text-gray-700">{flight.DEST}</td>
                              <td className="px-8 py-5">
                                <span className={`font-mono font-bold ${flight.ARR_DELAY > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                  {flight.ARR_DELAY > 0 ? `+${flight.ARR_DELAY}` : flight.ARR_DELAY}m
                                </span>
                              </td>
                              <td className="px-8 py-5">
                                {flight.CANCELLED === 1.0 ? (
                                  <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">Cancelled</span>
                                ) : (
                                  <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">On Time</span>
                                )}
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan="6" className="px-8 py-20 text-center text-gray-400 font-bold">No flight records match your search criteria.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'datasets' && (
                <motion.div
                  key="datasets"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="max-w-3xl mx-auto"
                >
                  <div className="bg-white border border-gray-200 rounded-3xl p-10 shadow-xl border-dashed border-2 text-center space-y-8">
                    <div className="w-20 h-20 bg-sky-50 rounded-full flex items-center justify-center mx-auto text-sky-500">
                      <Upload size={32} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-gray-900">Upload Flight Dataset</h3>
                      <p className="text-gray-500 mt-2 max-w-sm mx-auto font-medium">Import new raw flight data (CSV) to expand your intelligence engine. Files up to 500MB supported.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-left">
                        <CheckCircle size={20} className="text-green-500 mb-3" />
                        <h4 className="font-bold text-gray-900">Medallion Ready</h4>
                        <p className="text-xs text-gray-500 mt-1 font-medium">Automatic sorting into Bronze, Silver, and Gold layers.</p>
                      </div>
                      <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-left">
                        <TrendingUp size={20} className="text-sky-500 mb-3" />
                        <h4 className="font-bold text-gray-900">Auto Analytics</h4>
                        <p className="text-xs text-gray-500 mt-1 font-medium">Charts and KPIs will update instantly after ingestion.</p>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button className="px-10 py-4 bg-gray-900 hover:bg-black text-white font-black rounded-2xl shadow-xl shadow-gray-200 transition-all flex items-center justify-center space-x-3 mx-auto">
                        <Search size={20} />
                        <span>Select CSV File</span>
                      </button>
                      <p className="text-[10px] text-gray-400 mt-6 font-black uppercase tracking-[0.2em]">Supported Formats: .CSV, .XLSX, .GZ</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
