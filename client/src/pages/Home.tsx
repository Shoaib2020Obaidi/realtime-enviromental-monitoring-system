import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Polygon, useMap, Popup, useMapEvents } from "react-leaflet";
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, Tooltip } from "recharts";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { 
  Cloud, 
  Thermometer, 
  Droplets, 
  Wind, 
  Calendar as CalendarIcon, 
  Moon, 
  TrendingUp, 
  Activity,
  Users,
  Map as MapIcon,
  Home as HomeIcon,
  Settings,
  Bell,
  Globe,
  ChevronDown,
  AlertTriangle,
  X,
  Download,
  Sun,
  Clock,
  RefreshCw
} from "lucide-react";

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Mock Data & Constants
const ROOMS = [
  { 
    id: '0/50', 
    label: 'label 0/50', 
    status: 'normal',
    positions: [
      [21.4225, 39.8262],
      [21.4232, 39.8260],
      [21.4235, 39.8265],
      [21.4232, 39.8275],
      [21.4225, 39.8272],
      [21.4222, 39.8268]
    ]
  },
  { 
    id: '12/68', 
    label: 'label 12/68', 
    status: 'warning',
    positions: [
      [21.4215, 39.8252],
      [21.4222, 39.8250],
      [21.4225, 39.8255],
      [21.4222, 39.8265],
      [21.4215, 39.8262],
      [21.4212, 39.8258]
    ]
  },
  { 
    id: '34/92', 
    label: 'label 34/92', 
    status: 'critical',
    positions: [
      [21.4205, 39.8242],
      [21.4212, 39.8240],
      [21.4215, 39.8245],
      [21.4212, 39.8255],
      [21.4205, 39.8252],
      [21.4202, 39.8248]
    ]
  },
];

const MAKKAH_CENTER: [number, number] = [21.4225, 39.8262];

const MOCK_CHART_DATA = Array.from({ length: 12 }).map((_, i) => ({
  time: `${i * 2}:00`,
  temp: 30 + Math.random() * 10,
  oxygen: 18 + Math.random() * 4
}));

// Component to handle map view updates
function MapUpdater({ selectedRoom }: { selectedRoom: any }) {
  const map = useMap();
  useEffect(() => {
    if (selectedRoom && selectedRoom.id !== 'all' && selectedRoom.id !== 'none') {
      map.setView(selectedRoom.positions[0], 17);
    }
  }, [selectedRoom, map]);
  return null;
}

// Component to handle map clicks for deselection
function MapEvents({ onMapClick }: { onMapClick: () => void }) {
  useMapEvents({
    click: () => {
      onMapClick();
    },
  });
  return null;
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<any>(ROOMS[1]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [time, setTime] = useState(new Date());
  
  // Feature 12: Manual values for testing
  const [manualValues, setManualValues] = useState<Record<string, string>>({
    'Temperature': '38',
    'Humidity': '35',
    'CO2': '450',
    'Air Pressure': '1017',
    'Air Quality': '35',
    'Oxygen Level': '35',
    'PM2.5': '80'
  });

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    const timeInterval = setInterval(() => setTime(new Date()), 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(timeInterval);
    };
  }, []);

  const handleNotificationClick = () => {
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3");
    audio.play().catch(() => {});
    setShowNotifications(true);
  };
  
  const handleTrendClick = () => setShowTrends(true);
  const handleAlertClick = () => setShowNotifications(true);

  const filteredRooms = useMemo(() => {
    if (selectedRoom?.id === 'none') return [];
    if (selectedRoom?.id === 'all') return ROOMS;
    if (!selectedRoom && searchQuery === "") return ROOMS;
    return ROOMS.filter(r => r.label.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, selectedRoom]);

  const resetManualValues = (val: string = "0") => {
    const newValues = { ...manualValues };
    Object.keys(newValues).forEach(key => newValues[key] = val);
    setManualValues(newValues);
  };

  const updateManualValue = (key: string, val: string) => {
    setManualValues(prev => ({ ...prev, [key]: val }));
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[100]">
        <div className="w-16 h-16 border-4 border-gray-100 border-t-green-600 rounded-full animate-spin mb-4" />
        <span className="text-sm font-bold tracking-widest text-gray-800 uppercase">System Initializing...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans overflow-x-hidden relative">
      {/* Header */}
      <header className="bg-white border-b border-[#efefef] px-4 py-1.5 sticky top-0 z-50">
        <div className="flex items-center justify-between gap-2 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-4">
            {/* Feature 10: Outside Temperature Pane */}
            <div className="flex items-center gap-3 border border-[#efefef] rounded-lg p-2 bg-white shadow-sm min-w-[200px]">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Makkah</span>
                  <div className="flex items-center gap-1">
                    <Sun className="w-2.5 h-2.5 text-yellow-500" />
                    <span className="text-[7px] font-bold">Sunny</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-[#111]">42.3°C</span>
                  <div className="flex flex-col text-[7px] text-muted-foreground leading-tight gap-0.5">
                    <div className="flex items-center gap-1 bg-green-50 px-1 rounded">
                      <Cloud className="w-1.5 h-1.5 text-green-600" /> <span className="text-green-600 font-bold">AQI 35</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wind className="w-1.5 h-1.5" /> Wind <span className="text-[#333] font-bold">12 km/h</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-1.5 h-1.5" /> Hum <span className="text-[#333] font-bold">25%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="h-8 w-[1px] bg-[#efefef]" />
              <div className="flex flex-col items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-muted-foreground mb-0.5" />
                <span className="text-[10px] font-black">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                <span className="text-[7px] text-muted-foreground font-bold uppercase tracking-tighter">Local Time</span>
              </div>
            </div>

            <div className="h-8 w-[1px] bg-[#efefef]" />

            {/* Feature 9: Dates */}
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <CalendarIcon className="w-4 h-4 text-muted-foreground mb-0.5" />
                <span className="text-[10px] font-black">12 Feb 2025</span>
                <span className="text-[8px] text-muted-foreground font-bold">ميلادي</span>
              </div>
              <div className="flex flex-col items-center">
                <Moon className="w-4 h-4 text-muted-foreground mb-0.5" />
                <span className="text-[10px] font-black">١٤٤٧ / ١٢ / ٠٨</span>
                <span className="text-[8px] text-muted-foreground font-bold">هجري</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Feature 8: Trend View */}
            <button 
              onClick={handleTrendClick}
              className="flex items-center gap-2 border border-[#e6e6e6] rounded-lg px-3 py-1.5 bg-white shadow-sm hover:bg-gray-50 transition-all cursor-pointer"
            >
              <TrendingUp className="w-4 h-4 text-[#2c3e50]" />
              <div className="flex flex-col items-start">
                <span className="text-xs font-black">Trend View</span>
                <span className="text-[9px] text-muted-foreground font-bold">Historical Data</span>
              </div>
            </button>

            {/* Feature 7: Live Data Animation */}
            <div className="flex items-center gap-2 border border-[#e6e6e6] rounded-lg px-3 py-1.5 bg-white shadow-sm">
              <div className="relative flex items-center justify-center w-6 h-6">
                <div className="absolute inset-0 border-2 border-green-500/20 rounded-full border-t-green-500 animate-spin" />
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              </div>
              <span className="text-xs font-black">Live Data</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Feature 6: URL Buttons */}
            <div className="flex flex-col gap-0.5">
              <button onClick={() => window.open('https://replit.com', '_blank')} className="text-[9px] font-bold border border-[#e6e6e6] rounded px-3 py-0.5 bg-white hover:bg-gray-50 transition-colors cursor-pointer">Button Link 1</button>
              <button onClick={() => window.open('https://google.com', '_blank')} className="text-[9px] font-bold border border-[#e6e6e6] rounded px-3 py-0.5 bg-white hover:bg-gray-50 transition-colors cursor-pointer">Button Link 2</button>
            </div>

            <div className="flex flex-col gap-0.5 border-l border-[#efefef] pl-3">
              <button className="flex items-center gap-1.5 text-[9px] font-bold text-[#666] hover:text-[#111] cursor-pointer">
                <Globe className="w-3.5 h-3.5" /> Language
              </button>
              <button className="flex items-center gap-1.5 text-[9px] font-bold text-[#666] hover:text-[#111] opacity-50 cursor-not-allowed">
                <Settings className="w-3.5 h-3.5" /> System Configuration
              </button>
              {/* Feature 5: Notification Center */}
              <button 
                onClick={handleNotificationClick}
                className="flex items-center gap-1.5 text-[9px] font-bold text-[#666] hover:text-[#111] relative cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" /> Notification Center
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-6 gap-6 relative z-0">
        <div className="flex-1 bg-white rounded-xl border border-[#efefef] shadow-sm relative overflow-hidden flex flex-col">
          {/* Feature 2: Label-Search Dropdown */}
          <div className="absolute top-4 right-4 z-[400]">
            <div className="relative group">
              <div className="bg-white border border-[#efefef] rounded shadow-sm px-3 py-1 flex items-center gap-4 text-xs font-bold w-48 justify-between cursor-pointer group-hover:bg-gray-50">
                <input 
                  type="text" 
                  placeholder={selectedRoom?.label || "Search label..."}
                  className="bg-transparent border-none focus:ring-0 w-full text-xs font-bold placeholder:text-black"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <ChevronDown className="w-3 h-3" />
              </div>
              <div className="absolute top-full right-0 mt-1 w-full bg-white border border-[#efefef] rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all max-h-48 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-bold hover:bg-blue-50 cursor-pointer text-blue-600 border-b border-[#efefef]" onClick={() => { setSelectedRoom({ id: 'all', label: 'All' }); setSearchQuery(""); }}>All</div>
                <div className="px-3 py-2 text-xs font-bold hover:bg-red-50 cursor-pointer text-red-600 border-b border-[#efefef]" onClick={() => { setSelectedRoom({ id: 'none', label: 'None' }); setSearchQuery(""); }}>None</div>
                {ROOMS.map(room => (
                  <div 
                    key={room.id} 
                    className="px-3 py-2 text-xs font-bold hover:bg-gray-50 cursor-pointer"
                    onClick={() => { setSelectedRoom(room); setSearchQuery(""); }}
                  >
                    {room.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Feature 1: Leaflet Map */}
          <div className="flex-1 relative z-0">
            <MapContainer 
              center={MAKKAH_CENTER} 
              zoom={16} 
              style={{ height: "100%", width: "100%" }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <MapUpdater selectedRoom={selectedRoom} />
              <MapEvents onMapClick={() => setSelectedRoom(null)} />
              {filteredRooms.map(room => (
                <Polygon
                  key={room.id}
                  positions={room.positions as L.LatLngExpression[]}
                  pathOptions={{
                    fillColor: selectedRoom?.id === room.id ? '#fb923c' : (room.status === 'critical' ? '#ef4444' : room.status === 'warning' ? '#eab308' : '#22c55e'),
                    fillOpacity: 0.6,
                    color: '#fff',
                    weight: 2
                  }}
                  eventHandlers={{
                    click: (e) => {
                      setSelectedRoom(room);
                      L.DomEvent.stopPropagation(e);
                    }
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[180px]">
                      <h4 className="font-black text-sm mb-2 border-b pb-1">{room.label}</h4>
                      <div className="space-y-1 text-[10px]">
                        {Object.entries(manualValues).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span>{key}:</span>
                            <span className="font-bold">{value} {key === 'Temperature' ? '°C' : key === 'Humidity' ? '%' : key === 'CO2' ? 'ppm' : key === 'Air Pressure' ? 'mbar' : ''}</span>
                          </div>
                        ))}
                        <div className="flex justify-between border-t mt-1 pt-1">
                          <span>Status:</span>
                          <span className={`font-bold uppercase ${room.status === 'critical' ? 'text-red-500' : room.status === 'warning' ? 'text-yellow-600' : 'text-green-500'}`}>{room.status}</span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Polygon>
              ))}
            </MapContainer>
          </div>
        </div>

        <aside className="w-[320px] flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar relative z-0">
          {/* Feature 11: Static Data */}
          <div className="bg-white rounded-xl border border-[#efefef] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              <Users className="w-6 h-6 text-[#1a1a1a]" />
              <div className="flex flex-col">
                <span className="text-lg font-black leading-none">People <span className="text-[#0e640e]">2,350</span></span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <MapIcon className="w-6 h-6 text-[#1a1a1a]" />
              <div className="flex flex-col">
                <span className="text-lg font-black leading-none">Areas <span className="text-[#0e640e]">645</span></span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <HomeIcon className="w-6 h-6 text-[#1a1a1a]" />
              <div className="flex flex-col">
                <span className="text-lg font-black leading-none">Rooms <span className="text-[#0e640e]">7,500</span></span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#efefef] p-6 shadow-sm flex flex-col min-h-fit">
            <div className="flex items-center justify-between mb-4">
              <div className="flex flex-col">
                <span className="text-sm font-black text-[#1a1a1a]">Label {selectedRoom?.label || "---"} Information</span>
                <span className="text-[8px] font-bold text-muted-foreground uppercase">Live API Testing Mode</span>
              </div>
              <button 
                onClick={() => resetManualValues()} 
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="Reset values to 0"
              >
                <RefreshCw className="w-3 h-3 text-gray-400" />
              </button>
            </div>
            
            {/* Feature 12: Side Panel Data with Manual Input */}
            <div className="space-y-3 mb-6">
              {[
                { label: 'Temperature', icon: <Thermometer className="w-4 h-4" />, unit: '°C' },
                { label: 'Humidity', icon: <Droplets className="w-4 h-4" />, unit: '%' },
                { label: 'CO2', icon: <Cloud className="w-4 h-4" />, unit: 'ppm', status: 'green' },
                { label: 'Air Pressure', icon: <Wind className="w-4 h-4" />, unit: 'mbar' },
                { label: 'Air Quality', icon: <Activity className="w-4 h-4" />, unit: '', status: 'green' },
                { label: 'Oxygen Level', icon: <Activity className="w-4 h-4" />, unit: '', status: 'red' },
                { label: 'PM2.5', icon: <Activity className="w-4 h-4" />, unit: 'μg/m³' }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group py-0.5">
                  <div className="flex items-center gap-3">
                    <div className="text-muted-foreground">{item.icon}</div>
                    <span className="text-xs font-bold text-[#666]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={manualValues[item.label]} 
                      onChange={(e) => updateManualValue(item.label, e.target.value)}
                      className="w-12 text-right bg-gray-50 border-none rounded text-xs font-black p-0.5 focus:ring-1 focus:ring-green-500"
                    />
                    <span className="text-[10px] font-bold text-gray-400 min-w-[20px]">{item.unit}</span>
                    {item.status && (
                      <div className={`w-2 h-2 rounded-full ${item.status === 'green' ? 'bg-green-500' : 'bg-red-500'}`} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Feature 13: Temperature & Oxygen Charts */}
            <div className="space-y-4 border-t border-[#efefef] pt-4 mb-6">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Temperature History</span>
                <div className="h-20 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_CHART_DATA}>
                      <Line type="monotone" dataKey="temp" stroke="#22c55e" strokeWidth={2} dot={false} />
                      <Tooltip contentStyle={{ fontSize: '10px' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Oxygen Level History</span>
                <div className="h-20 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={MOCK_CHART_DATA}>
                      <Bar dataKey="oxygen" fill="#0ea5e9" radius={[2, 2, 0, 0]} />
                      <Tooltip contentStyle={{ fontSize: '10px' }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Feature 14: Latest Alerts */}
            <div 
              onClick={handleAlertClick}
              className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-center gap-4 group cursor-pointer hover:bg-red-100 transition-colors"
            >
              <div className="flex-1">
                <h4 className="text-red-600 font-black text-xs uppercase mb-1 text-center">Alerts!</h4>
                <p className="text-red-700 text-sm font-bold leading-tight text-center">High temperature</p>
                <p className="text-[10px] text-red-500 font-bold mt-1 text-center">Please Click here for Details</p>
              </div>
              <div className="relative">
                <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Notifications Modal */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={() => setShowNotifications(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-gray-400" />
                  <h3 className="font-black text-sm">Notifications (4)</h3>
                </div>
                <button onClick={() => setShowNotifications(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-3 bg-white">
                {[
                  { label: 'label 0/50', msg: 'High Temperature 40°C', time: '5m ago', color: 'red' },
                  { label: 'label 0/50', msg: 'Low Oxygen Level', time: '10m ago', color: 'orange' },
                  { label: 'label 12/68', msg: 'CO2 Raised', time: '15m ago', color: 'orange' },
                  { label: 'label 12/68', msg: 'Bad Air Quality', time: '20m ago', color: 'red' },
                ].map((n, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-gray-400 w-16">{n.label}</span>
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded bg-${n.color === 'red' ? 'red-50' : 'orange-50'} text-${n.color === 'red' ? 'red-500' : 'orange-500'}`}>
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold">{n.msg}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] text-gray-400 font-bold">{n.time}</span>
                      <button className="text-[10px] font-bold text-gray-400 hover:text-black border border-gray-200 rounded px-2 py-0.5 cursor-pointer">Alert Sound</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t flex items-center justify-between">
                <button className="text-xs font-bold text-blue-500 underline cursor-pointer">View all</button>
                <button className="text-xs font-bold text-gray-400 hover:text-red-500 cursor-pointer">Clear all</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trend Modal */}
      <AnimatePresence>
        {showTrends && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={() => setShowTrends(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden border border-gray-100"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-gray-400" />
                  <h3 className="font-black text-sm">Environmental Trends (1-Day View) <span className="ml-2 text-cyan-500 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-100">{selectedRoom?.label || "---"}</span></h3>
                </div>
                <button onClick={() => setShowTrends(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-8 grid grid-cols-3 gap-6 bg-white">
                {['Temperature', 'Humidity', 'Air Pressure', 'CO2', 'CO, CO2', 'Oxygen Level', 'Air Quality', 'Oxygen Level', 'PM2.5'].map((t, i) => (
                  <div key={i} className="p-4 bg-gray-50/50 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black text-gray-500 uppercase">{t}</span>
                    </div>
                    <div className="h-20 flex items-end gap-0.5">
                      {Array.from({ length: 20 }).map((_, j) => (
                        <div 
                          key={j} 
                          className="flex-1 bg-blue-400/20 hover:bg-blue-400 transition-colors" 
                          style={{ height: `${20 + Math.random() * 80}%` }} 
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t flex items-center justify-between">
                <button className="text-xs font-bold text-blue-500 underline cursor-pointer">View Historical Data</button>
                <button className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 border border-green-100 px-3 py-1.5 rounded hover:bg-green-100 transition-colors cursor-pointer">
                  <Download className="w-4 h-4" /> CSV
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
