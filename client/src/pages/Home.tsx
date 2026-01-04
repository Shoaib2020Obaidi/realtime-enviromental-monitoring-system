import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Polygon, useMap, Popup, useMapEvents } from "react-leaflet";
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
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

const generateChartData = () => Array.from({ length: 12 }).map((_, i) => ({
  time: `${i * 2}:00`,
  temp: 30 + Math.random() * 10,
  oxygen: 18 + Math.random() * 4,
  humidity: 20 + Math.random() * 40,
  co2: 400 + Math.random() * 200,
  aqi: 20 + Math.random() * 60,
  pm25: 10 + Math.random() * 50
}));

// Component to handle map view updates
function MapUpdater({ selectedRoom }: { selectedRoom: any }) {
  const map = useMap();
  useEffect(() => {
    if (selectedRoom && selectedRoom.id !== 'all' && selectedRoom.id !== 'none') {
      const bounds = L.latLngBounds(selectedRoom.positions);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
    } else if (selectedRoom?.id === 'all') {
      const allPositions = ROOMS.flatMap(r => r.positions);
      if (allPositions.length > 0) {
        map.fitBounds(L.latLngBounds(allPositions as L.LatLngExpression[]), { padding: [50, 50] });
      }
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
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [time, setTime] = useState(new Date());
  const [notifications, setNotifications] = useState([
    { id: 1, label: 'label 0/50', msg: 'High Temperature 40°C', time: new Date(Date.now() - 300000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), color: 'red' },
    { id: 2, label: 'label 0/50', msg: 'Low Oxygen Level', time: new Date(Date.now() - 600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), color: 'orange' },
    { id: 3, label: 'label 12/68', msg: 'CO2 Raised', time: new Date(Date.now() - 900000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), color: 'orange' },
    { id: 4, label: 'label 12/68', msg: 'Bad Air Quality', time: new Date(Date.now() - 1200000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), color: 'red' },
  ]);
  const [chartData, setChartData] = useState(generateChartData());
  const [isRotating, setIsRotating] = useState(true);

  // Manual values for testing
  const [manualValues, setManualValues] = useState<Record<string, string>>({
    'Temperature': '38',
    'Humidity': '35',
    'CO2': '450',
    'Oxygen Level': '35',
    'Air Quality': '35',
    'PM2.5': '80'
  });

  // Smooth data update without blinking
  useEffect(() => {
    const dataTimer = setInterval(() => {
      setChartData(generateChartData());
    }, 60000);
    
    const rotationTimer = setInterval(() => {
      if (isRotating && !selectedRoom) {
        setActiveRoomIndex((prev) => (prev + 1) % ROOMS.length);
      }
    }, 60000);

    return () => {
      clearInterval(dataTimer);
      clearInterval(rotationTimer);
    };
  }, [isRotating, selectedRoom]);

  // Handle auto-adding notifications every few minutes for testing
  useEffect(() => {
    const notificationTimer = setInterval(() => {
      const newAlert = {
        id: Date.now(),
        label: ROOMS[Math.floor(Math.random() * ROOMS.length)].label,
        msg: 'New Alert Detected',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        color: Math.random() > 0.5 ? 'red' : 'orange'
      };
      setNotifications(prev => [newAlert, ...prev]);
      playBeep();
    }, 120000);
    return () => clearInterval(notificationTimer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    const timeInterval = setInterval(() => setTime(new Date()), 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(timeInterval);
    };
  }, []);

  const playBeep = () => {
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3");
    audio.play().catch(() => {});
  };

  const handleNotificationClick = () => setShowNotifications(true);
  const handleTrendClick = () => setShowTrends(true);
  const handleAlertClick = () => setShowNotifications(true);
  const handleClearAll = () => setNotifications([]);
  
  const downloadCSV = () => {
    const headers = "Time,Temperature,Oxygen,Humidity,CO2,AQI,PM2.5\n";
    const csvContent = chartData.map(d => `${d.time},${d.temp},${d.oxygen},${d.humidity},${d.co2},${d.aqi},${d.pm25}`).join("\n");
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical_data_${new Date().toISOString()}.csv`;
    a.click();
  };

  const currentDisplayRoom = selectedRoom || ROOMS[activeRoomIndex];

  const filteredRooms = useMemo(() => {
    if (selectedRoom?.id === 'none') return [];
    if (selectedRoom?.id === 'all') return ROOMS;
    if (searchQuery.trim() !== "") {
      return ROOMS.filter(r => r.label.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return ROOMS;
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
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans overflow-hidden relative h-screen">
      <header className="bg-white border-b border-[#efefef] px-4 py-1 sticky top-0 z-[100]">
        <div className="flex items-center justify-between gap-2 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 border border-[#efefef] rounded-lg p-1.5 bg-white shadow-sm min-w-[180px]">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider">Makkah</span>
                  <div className="flex items-center gap-1">
                    <Sun className="w-2 h-2 text-yellow-500" />
                    <span className="text-[6px] font-bold text-gray-400">Sunny</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-[#111]">42.3°C</span>
                  <div className="flex flex-col text-[6px] text-muted-foreground leading-tight gap-0.5">
                    <div className="flex items-center gap-1 bg-green-50 px-1 rounded">
                      <Cloud className="w-1 h-1 text-green-600" /> <span className="text-green-600 font-bold">AQI 35</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wind className="w-1 h-1" /> Wind <span className="text-[#333] font-bold">12 km/h</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-1 h-1" /> Hum <span className="text-[#333] font-bold">25%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="h-6 w-[1px] bg-[#efefef]" />
              <div className="flex flex-col items-center justify-center px-1">
                <Clock className="w-3 h-3 text-muted-foreground mb-0.5" />
                <span className="text-[9px] font-black leading-none">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                <span className="text-[6px] text-muted-foreground font-bold uppercase tracking-tighter mt-0.5">Local Time</span>
              </div>
            </div>
            <div className="h-8 w-[1px] bg-[#efefef]" />
            <div className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <CalendarIcon className="w-3 h-3 text-muted-foreground mb-0.5" />
                <span className="text-[9px] font-black">12 Feb 2025</span>
                <span className="text-[7px] text-muted-foreground font-bold">ميلادي</span>
              </div>
              <div className="flex flex-col items-center border-l border-[#efefef] pl-2">
                <Moon className="w-3 h-3 text-muted-foreground mb-0.5" />
                <span className="text-[9px] font-black">١٤٤٧ / ١٢ / ٠٨</span>
                <span className="text-[7px] text-muted-foreground font-bold">هجري</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleTrendClick} className="flex items-center gap-2 border border-[#e6e6e6] rounded-lg px-2.5 py-1 bg-white shadow-sm hover:bg-gray-50 transition-all cursor-pointer">
              <TrendingUp className="w-3.5 h-3.5 text-[#2c3e50]" />
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-black leading-none">Trend View</span>
                <span className="text-[7px] text-muted-foreground font-bold">Historical Data</span>
              </div>
            </button>
            <div className="flex items-center gap-2 border border-[#e6e6e6] rounded-lg px-2.5 py-1 bg-white shadow-sm">
              <div className="relative flex items-center justify-center w-5 h-5">
                <div className="absolute inset-0 border-2 border-green-500/20 rounded-full border-t-green-500 animate-spin" />
                <div className="w-1 h-1 bg-green-500 rounded-full" />
              </div>
              <span className="text-[10px] font-black">Live Data</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-0.5">
              <button onClick={() => window.open('https://replit.com', '_blank')} className="text-[8px] font-bold border border-[#e6e6e6] rounded px-2 py-0.5 bg-white hover:bg-gray-50 transition-colors cursor-pointer leading-none">Button Link 1</button>
              <button onClick={() => window.open('https://google.com', '_blank')} className="text-[8px] font-bold border border-[#e6e6e6] rounded px-2 py-0.5 bg-white hover:bg-gray-50 transition-colors cursor-pointer leading-none">Button Link 2</button>
            </div>
            <div className="flex flex-col gap-0.5 border-l border-[#efefef] pl-2">
              <button className="flex items-center gap-1 text-[8px] font-bold text-[#666] hover:text-[#111] cursor-pointer">
                <Globe className="w-3 h-3" /> Language
              </button>
              <button className="flex items-center gap-1 text-[8px] font-bold text-[#666] hover:text-[#111] opacity-50 cursor-not-allowed">
                <Settings className="w-3 h-3" /> System Configuration
              </button>
              <button onClick={handleNotificationClick} className="flex items-center gap-1 text-[8px] font-bold text-[#666] hover:text-[#111] relative cursor-pointer">
                <Bell className="w-3 h-3" /> Notification Center
                {notifications.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[12px] h-[12px] bg-red-500 text-white text-[7px] font-bold rounded-full flex items-center justify-center px-0.5">
                    {notifications.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex overflow-hidden p-4 gap-4 relative z-0">
        <div className="flex-1 bg-white rounded-xl border border-[#efefef] shadow-sm relative overflow-hidden flex flex-col">
          <div className="absolute top-4 right-4 z-[400]">
            <div className="relative group">
              <div className="bg-white border border-[#efefef] rounded shadow-sm px-3 py-1 flex items-center gap-4 text-xs font-bold w-56 justify-between cursor-pointer group-hover:bg-gray-50">
                <input 
                  type="text" 
                  placeholder={selectedRoom?.label || "Search label..."}
                  className="bg-transparent border-none focus:ring-0 w-full text-xs font-bold placeholder:text-gray-400"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value === "") setSelectedRoom(null);
                  }}
                />
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </div>
              <div className="absolute top-full right-0 mt-1 w-full bg-white border border-[#efefef] rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all max-h-64 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-bold hover:bg-blue-50 cursor-pointer text-blue-600 border-b border-[#efefef]" onClick={() => { setSelectedRoom({ id: 'all', label: 'All' }); setSearchQuery(""); setIsRotating(false); }}>All</div>
                <div className="px-3 py-2 text-xs font-bold hover:bg-red-50 cursor-pointer text-red-600 border-b border-[#efefef]" onClick={() => { setSelectedRoom({ id: 'none', label: 'None' }); setSearchQuery(""); setIsRotating(false); }}>None</div>
                {ROOMS.filter(r => r.label.toLowerCase().includes(searchQuery.toLowerCase())).map(room => (
                  <div key={room.id} className="px-3 py-2 text-xs font-bold hover:bg-gray-50 cursor-pointer flex items-center justify-between" onClick={() => { setSelectedRoom(room); setSearchQuery(""); setIsRotating(false); }}>
                    <span>{room.label}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${room.status === 'critical' ? 'bg-red-500' : room.status === 'warning' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1 relative z-0">
            <MapContainer center={MAKKAH_CENTER} zoom={16} style={{ height: "100%", width: "100%" }} zoomControl={true}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
              <MapUpdater selectedRoom={selectedRoom} />
              <MapEvents onMapClick={() => { setSelectedRoom(null); setIsRotating(true); }} />
              {filteredRooms.map(room => (
                <Polygon
                  key={room.id}
                  positions={room.positions as L.LatLngExpression[]}
                  pathOptions={{
                    fillColor: (selectedRoom?.id === room.id || (!selectedRoom && currentDisplayRoom.id === room.id)) ? '#fb923c' : (room.status === 'critical' ? '#ef4444' : room.status === 'warning' ? '#eab308' : '#22c55e'),
                    fillOpacity: 0.6,
                    color: '#fff',
                    weight: 2
                  }}
                  eventHandlers={{
                    click: (e) => {
                      setSelectedRoom(room);
                      setIsRotating(false);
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
        <aside className="w-[320px] flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar relative z-0">
          <div className="bg-white rounded-xl border border-[#efefef] p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-4">
              <Users className="w-5 h-5 text-[#1a1a1a]" />
              <div className="flex flex-col"><span className="text-base font-black leading-none">People <span className="text-[#0e640e]">2,350</span></span></div>
            </div>
            <div className="flex items-center gap-4">
              <MapIcon className="w-5 h-5 text-[#1a1a1a]" />
              <div className="flex flex-col"><span className="text-base font-black leading-none">Areas <span className="text-[#0e640e]">645</span></span></div>
            </div>
            <div className="flex items-center gap-4">
              <HomeIcon className="w-5 h-5 text-[#1a1a1a]" />
              <div className="flex flex-col"><span className="text-base font-black leading-none">Rooms <span className="text-[#0e640e]">7,500</span></span></div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#efefef] p-5 shadow-sm flex flex-col min-h-fit">
            <div className="flex items-center justify-between mb-4">
              <div className="flex flex-col">
                <span className="text-xs font-black text-[#1a1a1a] uppercase">{currentDisplayRoom ? `Room: ${currentDisplayRoom.label}` : 'No Area Selected'}</span>
                <span className="text-[7px] font-bold text-muted-foreground uppercase tracking-wider">{selectedRoom ? 'Manual View' : 'Rotating View (60s)'}</span>
              </div>
              <button onClick={() => resetManualValues()} className="p-1 hover:bg-gray-100 rounded transition-colors" title="Reset values to 0">
                <RefreshCw className="w-3 h-3 text-gray-400" />
              </button>
            </div>
            <div className="space-y-2 mb-4">
              {[
                { label: 'Temperature', icon: <Thermometer className="w-3.5 h-3.5" />, unit: '°C' },
                { label: 'Humidity', icon: <Droplets className="w-3.5 h-3.5" />, unit: '%' },
                { label: 'CO2', icon: <Cloud className="w-3.5 h-3.5" />, unit: 'ppm', status: 'green' },
                { label: 'Air Quality', icon: <Activity className="w-3.5 h-3.5" />, unit: '', status: 'green' },
                { label: 'Oxygen Level', icon: <Activity className="w-3.5 h-3.5" />, unit: '', status: 'red' },
                { label: 'PM2.5', icon: <Activity className="w-3.5 h-3.5" />, unit: 'μg/m³' }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group py-0.5">
                  <div className="flex items-center gap-2">
                    <div className="text-muted-foreground">{item.icon}</div>
                    <span className="text-[10px] font-bold text-[#666]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input type="text" value={manualValues[item.label] || "null"} onChange={(e) => updateManualValue(item.label, e.target.value)} className="w-10 text-right bg-gray-50 border-none rounded text-[10px] font-black p-0.5 focus:ring-1 focus:ring-green-500" />
                    <span className="text-[8px] font-bold text-gray-400 min-w-[15px]">{item.unit}</span>
                    {item.status && <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'green' ? 'bg-green-500' : 'bg-red-500'}`} />}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4 border-t border-[#efefef] pt-4 mb-4">
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-muted-foreground uppercase mb-1">Temperature History</span>
                <div className="h-20 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="time" hide />
                      <YAxis fontSize={8} tickCount={3} />
                      <Tooltip contentStyle={{ fontSize: '8px' }} />
                      <Line type="monotone" dataKey="temp" stroke="#22c55e" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-muted-foreground uppercase mb-1">Oxygen Level History</span>
                <div className="h-20 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="time" hide />
                      <YAxis fontSize={8} tickCount={3} />
                      <Tooltip contentStyle={{ fontSize: '8px' }} />
                      <Bar dataKey="oxygen" fill="#0ea5e9" radius={[2, 2, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div onClick={handleAlertClick} className="bg-red-50 border border-red-100 rounded-lg p-3 flex items-center gap-3 group cursor-pointer hover:bg-red-100 transition-colors">
              <div className="flex-1">
                <h4 className="text-red-600 font-black text-[10px] uppercase mb-0.5 text-center">Alerts!</h4>
                <p className="text-red-700 text-xs font-bold leading-tight text-center">Critical Levels Detected</p>
                <p className="text-[8px] text-red-500 font-bold mt-1 text-center italic">Click for Details</p>
              </div>
              <div className="relative"><AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" /></div>
            </div>
          </div>
        </aside>
      </main>
      <AnimatePresence>
        {showNotifications && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={() => setShowNotifications(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[80vh] overflow-hidden border border-gray-100" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-2"><Bell className="w-5 h-5 text-gray-400" /><h3 className="font-black text-sm">Notifications ({notifications.length})</h3></div>
                <button onClick={() => setShowNotifications(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400"><Bell className="w-12 h-12 mb-4 opacity-20" /><p className="text-sm font-bold">No active notifications</p></div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                      <div className="flex items-center gap-4"><span className="text-[10px] font-black text-gray-400 w-16">{n.label}</span><div className="flex items-center gap-2"><div className={`p-1 rounded ${n.color === 'red' ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-500'}`}><AlertTriangle className="w-4 h-4" /></div><span className="text-xs font-bold">{n.msg}</span></div></div>
                      <div className="flex items-center gap-4"><span className="text-[10px] text-gray-400 font-bold">{n.time}</span><button className="text-[10px] font-bold text-gray-400 hover:text-black border border-gray-200 rounded px-2 py-0.5 cursor-pointer">Beep On</button></div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 bg-gray-50 border-t flex items-center justify-between shrink-0">
                <button className="text-xs font-bold text-blue-500 underline cursor-pointer" onClick={() => setShowHistory(true)}>View Historical Alerts</button>
                <button className="text-xs font-bold text-gray-400 hover:text-red-500 cursor-pointer" onClick={handleClearAll}>Clear all</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showTrends && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={() => setShowTrends(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-xl shadow-2xl w-full max-w-5xl flex flex-col max-h-[90vh] overflow-hidden border border-gray-100" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-gray-400" /><h3 className="font-black text-sm">Environmental Trends (1-Day View) <span className="ml-2 text-cyan-500 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-100">{currentDisplayRoom?.label || "---"}</span></h3></div>
                <div className="flex items-center gap-3"><button onClick={downloadCSV} className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 border border-green-100 px-3 py-1.5 rounded hover:bg-green-100 transition-colors cursor-pointer"><Download className="w-4 h-4" /> Export CSV</button><button onClick={() => setShowTrends(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer"><X className="w-5 h-5" /></button></div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {['Temperature', 'Humidity', 'CO2', 'Oxygen Level', 'Air Quality', 'PM2.5'].map((t, i) => (
                    <div key={i} className="p-4 bg-gray-50/50 rounded-lg border border-gray-100 hover:border-blue-200 transition-all flex flex-col min-h-[220px]">
                      <div className="flex items-center justify-between mb-4"><span className="text-[10px] font-black text-gray-500 uppercase">{t}</span></div>
                      <div className="flex-1 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          {i % 2 === 0 ? (
                            <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" /><XAxis dataKey="time" fontSize={8} /><YAxis fontSize={8} /><Tooltip /><Line type="monotone" dataKey={t === 'Temperature' ? 'temp' : t === 'CO2' ? 'co2' : 'aqi'} stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart>
                          ) : (
                            <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" /><XAxis dataKey="time" fontSize={8} /><YAxis fontSize={8} /><Tooltip /><Bar dataKey={t === 'Humidity' ? 'humidity' : t === 'Oxygen Level' ? 'oxygen' : 'pm25'} fill="#3b82f6" radius={[2, 2, 0, 0]} isAnimationActive={false} /></BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-gray-50 border-t flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4"><div className="flex flex-col"><span className="text-[10px] text-gray-400 font-bold uppercase">Start Date</span><input type="date" className="text-xs font-bold border rounded px-2 py-1" /></div><div className="flex flex-col"><span className="text-[10px] text-gray-400 font-bold uppercase">End Date</span><input type="date" className="text-xs font-bold border rounded px-2 py-1" /></div></div>
                <button className="text-xs font-bold text-blue-500 underline cursor-pointer" onClick={() => setShowHistory(true)}>Expand Historical View</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-md z-[300] flex items-center justify-center p-8" onClick={() => setShowHistory(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl flex flex-col h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-3"><Activity className="w-6 h-6 text-blue-500" /><h2 className="text-xl font-black">Full System Logs & Historical Records</h2></div>
                <button onClick={() => setShowHistory(false)} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-all cursor-pointer"><X className="w-6 h-6" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar grid grid-cols-1 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4"><h3 className="font-black text-gray-400 uppercase text-xs tracking-widest">Global Notification Log</h3><button className="text-xs font-bold text-red-500 px-3 py-1 bg-red-50 rounded" onClick={handleClearAll}>Purge Log</button></div>
                  <div className="border rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-4 py-3 font-black text-gray-500 uppercase text-[10px]">ID</th>
                          <th className="px-4 py-3 font-black text-gray-500 uppercase text-[10px]">Label</th>
                          <th className="px-4 py-3 font-black text-gray-500 uppercase text-[10px]">Message</th>
                          <th className="px-4 py-3 font-black text-gray-500 uppercase text-[10px]">Severity</th>
                          <th className="px-4 py-3 font-black text-gray-500 uppercase text-[10px]">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {notifications.map((n, idx) => (
                          <tr key={n.id} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3 font-mono text-[10px] text-gray-400">#{notifications.length - idx}</td>
                            <td className="px-4 py-3 font-black">{n.label}</td>
                            <td className="px-4 py-3 font-bold text-gray-600">{n.msg}</td>
                            <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${n.color === 'red' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>{n.color === 'red' ? 'Critical' : 'Warning'}</span></td>
                            <td className="px-4 py-3 text-xs text-gray-400">{n.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-black text-gray-400 uppercase text-xs tracking-widest">Full Historical Trend Data</h3>
                  <div className="h-[400px] border rounded-xl p-4 shadow-sm">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="temp" stroke="#ef4444" name="Temp" strokeWidth={3} dot={false} isAnimationActive={false} />
                        <Line type="monotone" dataKey="humidity" stroke="#3b82f6" name="Humidity" strokeWidth={3} dot={false} isAnimationActive={false} />
                        <Line type="monotone" dataKey="oxygen" stroke="#10b981" name="Oxygen" strokeWidth={3} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-gray-400 italic">Historical data is retained for 30 days.</span>
                <button onClick={downloadCSV} className="flex items-center gap-2 text-sm font-black text-white bg-blue-600 px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30"><Download className="w-5 h-5" /> Download Complete Report</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
