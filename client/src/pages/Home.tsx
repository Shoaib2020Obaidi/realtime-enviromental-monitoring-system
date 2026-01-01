import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Polygon, useMap } from "react-leaflet";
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
      [21.4230, 39.8262],
      [21.4230, 39.8272],
      [21.4225, 39.8272]
    ]
  },
  { 
    id: '12/68', 
    label: 'label 12/68', 
    status: 'warning',
    positions: [
      [21.4215, 39.8252],
      [21.4220, 39.8252],
      [21.4220, 39.8262],
      [21.4215, 39.8262]
    ]
  },
  { 
    id: '34/92', 
    label: 'label 34/92', 
    status: 'critical',
    positions: [
      [21.4205, 39.8242],
      [21.4210, 39.8242],
      [21.4210, 39.8252],
      [21.4205, 39.8252]
    ]
  },
];

const MAKKAH_CENTER: [number, number] = [21.4225, 39.8262];

// Component to handle map view updates
function MapUpdater({ selectedRoom }: { selectedRoom: any }) {
  const map = useMap();
  useEffect(() => {
    if (selectedRoom) {
      map.setView(selectedRoom.positions[0], 17);
    }
  }, [selectedRoom, map]);
  return null;
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(ROOMS[1]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTrends, setShowTrends] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleNotificationClick = () => setShowNotifications(true);
  const handleTrendClick = () => setShowTrends(true);
  const handleAlertClick = () => setShowNotifications(true);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[100]">
        <div className="w-16 h-16 border-4 border-gray-100 border-t-green-600 rounded-full animate-spin mb-4" />
        <span className="text-sm font-bold tracking-widest text-gray-800">SYSTEM INITIALIZING...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans overflow-x-hidden relative">
      {/* Header */}
      <header className="bg-white border-b border-[#efefef] px-6 py-2 sticky top-0 z-50">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Outside Temperature</span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-[#111]">42.3°C</span>
                <div className="flex flex-col text-[8px] text-muted-foreground leading-tight">
                  <div className="flex items-center gap-1">
                    <Cloud className="w-2 h-2" /> Air Quality <span className="text-green-600 font-bold">35</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind className="w-2 h-2" /> Wind <span className="text-[#333] font-bold">12 km/h</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-10 w-[1px] bg-[#efefef]" />

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <CalendarIcon className="w-5 h-5 text-muted-foreground mb-1" />
                <span className="text-xs font-black">12 Feb 2025</span>
                <span className="text-[9px] text-muted-foreground font-bold">ميلادي</span>
              </div>
              <div className="flex flex-col items-center">
                <Moon className="w-5 h-5 text-muted-foreground mb-1" />
                <span className="text-xs font-black">١٤٤٧ / ١٢ / ٠٨</span>
                <span className="text-[9px] text-muted-foreground font-bold">هجري</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <button 
              onClick={handleTrendClick}
              className="flex items-center gap-3 border border-[#e6e6e6] rounded-lg px-4 py-2 bg-white shadow-sm hover:bg-gray-50 transition-all cursor-pointer"
            >
              <TrendingUp className="w-5 h-5 text-[#2c3e50]" />
              <div className="flex flex-col items-start">
                <span className="text-sm font-black">Trend View</span>
                <span className="text-[10px] text-muted-foreground font-bold">Historical Data</span>
              </div>
            </button>

            <div className="flex items-center gap-3 border border-[#e6e6e6] rounded-lg px-4 py-2 bg-white shadow-sm">
              <div className="relative flex items-center justify-center w-8 h-8">
                <div className="absolute inset-0 border-2 border-green-500/20 rounded-full border-t-green-500 animate-spin" />
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              </div>
              <span className="text-sm font-black">Live Data</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <button className="text-[10px] font-bold border border-[#e6e6e6] rounded px-4 py-1 bg-white hover:bg-gray-50 transition-colors cursor-pointer">Button Link 1</button>
              <button className="text-[10px] font-bold border border-[#e6e6e6] rounded px-4 py-1 bg-white hover:bg-gray-50 transition-colors cursor-pointer">Button Link 2</button>
            </div>

            <div className="flex flex-col gap-1 border-l border-[#efefef] pl-4">
              <button className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111] cursor-pointer">
                <Globe className="w-4 h-4" /> Language
              </button>
              <button className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111] opacity-50 cursor-not-allowed">
                <Settings className="w-4 h-4" /> System Configuration
              </button>
              <button 
                onClick={handleNotificationClick}
                className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111] relative cursor-pointer"
              >
                <Bell className="w-4 h-4" /> Notification Center
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        <div className="flex-1 bg-white rounded-xl border border-[#efefef] shadow-sm relative overflow-hidden flex flex-col">
          <div className="absolute top-4 right-4 z-[1000]">
            <div className="relative group">
              <div className="bg-white border border-[#efefef] rounded shadow-sm px-3 py-1 flex items-center gap-4 text-xs font-bold w-48 justify-between cursor-pointer group-hover:bg-gray-50">
                <span>{selectedRoom.label}</span>
                <ChevronDown className="w-3 h-3" />
              </div>
              <div className="absolute top-full right-0 mt-1 w-full bg-white border border-[#efefef] rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                {ROOMS.map(room => (
                  <div 
                    key={room.id} 
                    className="px-3 py-2 text-xs font-bold hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedRoom(room)}
                  >
                    {room.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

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
              {ROOMS.map(room => (
                <Polygon
                  key={room.id}
                  positions={room.positions as L.LatLngExpression[]}
                  pathOptions={{
                    fillColor: selectedRoom.id === room.id ? '#fb923c' : (room.status === 'critical' ? '#ef4444' : room.status === 'warning' ? '#eab308' : '#22c55e'),
                    fillOpacity: 0.6,
                    color: '#fff',
                    weight: 2
                  }}
                  eventHandlers={{
                    click: () => setSelectedRoom(room)
                  }}
                />
              ))}
            </MapContainer>
          </div>
        </div>

        <aside className="w-[320px] flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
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

          <div className="bg-white rounded-xl border border-[#efefef] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-black text-[#1a1a1a]">Label {selectedRoom.id} Information</span>
            </div>
            
            <div className="space-y-4">
              {[
                { label: 'Temperature', value: '38 °C', icon: <Thermometer className="w-4 h-4" /> },
                { label: 'Humidity', value: '35 %', icon: <Droplets className="w-4 h-4" /> },
                { label: 'CO2', value: '450 ppm', icon: <Cloud className="w-4 h-4" />, status: 'green' },
                { label: 'Air Pressure', value: '1017 mbar', icon: <Wind className="w-4 h-4" /> },
                { label: 'Air Quality', value: '35', icon: <Activity className="w-4 h-4" />, status: 'green' },
                { label: 'Oxygen Level', value: '35', icon: <Activity className="w-4 h-4" />, status: 'red' },
                { label: 'PM2.5', value: '80 μg/m³', icon: <Activity className="w-4 h-4" /> }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group py-1">
                  <div className="flex items-center gap-3">
                    <div className="text-muted-foreground">{item.icon}</div>
                    <span className="text-xs font-bold text-[#666]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black">{item.value}</span>
                    {item.status && (
                      <div className={`w-2 h-2 rounded-full ${item.status === 'green' ? 'bg-green-500' : 'bg-red-500'}`} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div 
              onClick={handleAlertClick}
              className="mt-8 bg-red-50 border border-red-100 rounded-lg p-4 flex items-center gap-4 group cursor-pointer hover:bg-red-100 transition-colors"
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
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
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
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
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
                  <h3 className="font-black text-sm">Environmental Trends (1-Day View) <span className="ml-2 text-cyan-500 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-100">{selectedRoom.label}</span></h3>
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
