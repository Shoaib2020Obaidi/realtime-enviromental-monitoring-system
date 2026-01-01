import { motion } from "framer-motion";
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
  AlertTriangle
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans overflow-x-hidden">
      {/* Header */}
      <header className="bg-white border-b border-[#efefef] px-6 py-2 sticky top-0 z-50">
        <div className="flex items-center justify-between gap-4">
          {/* Weather & Date Section */}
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

          {/* Center Info */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 border border-[#e6e6e6] rounded-lg px-4 py-2 bg-white shadow-sm">
              <TrendingUp className="w-5 h-5 text-[#2c3e50]" />
              <div className="flex flex-col">
                <span className="text-sm font-black">Trend View</span>
                <span className="text-[10px] text-muted-foreground font-bold">Historical Data</span>
              </div>
            </div>

            <div className="flex items-center gap-3 border border-[#e6e6e6] rounded-lg px-4 py-2 bg-white shadow-sm">
              <div className="relative flex items-center justify-center w-8 h-8">
                <div className="absolute inset-0 border-2 border-green-500/20 rounded-full border-t-green-500 animate-spin" />
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              </div>
              <span className="text-sm font-black">Live Data</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <button className="text-[10px] font-bold border border-[#e6e6e6] rounded px-4 py-1 bg-white hover:bg-gray-50 transition-colors">Button Link 1</button>
              <button className="text-[10px] font-bold border border-[#e6e6e6] rounded px-4 py-1 bg-white hover:bg-gray-50 transition-colors">Button Link 2</button>
            </div>

            <div className="flex flex-col gap-1 border-l border-[#efefef] pl-4">
              <button className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111]">
                <Globe className="w-4 h-4" /> Language
              </button>
              <button className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111]">
                <Settings className="w-4 h-4" /> System Configuration
              </button>
              <button className="flex items-center gap-2 text-[10px] font-bold text-[#666] hover:text-[#111]">
                <Bell className="w-4 h-4" /> Notification Center
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        {/* Left Map Content */}
        <div className="flex-1 bg-white rounded-xl border border-[#efefef] shadow-sm relative overflow-hidden flex flex-col">
          <div className="absolute top-4 right-4 z-10">
            <div className="bg-white border border-[#efefef] rounded shadow-sm px-3 py-1 flex items-center gap-4 text-xs font-bold">
              <span>label</span>
              <ChevronDown className="w-3 h-3" />
            </div>
          </div>

          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
            <button className="w-8 h-8 bg-white border border-[#efefef] rounded shadow-sm flex items-center justify-center font-bold text-lg">+</button>
            <button className="w-8 h-8 bg-white border border-[#efefef] rounded shadow-sm flex items-center justify-center font-bold text-lg">-</button>
          </div>

          <div className="flex-1 bg-[#f4f1ea] relative">
            {/* Mock Map Background with Stylized Grid */}
            <div className="absolute inset-0 opacity-20" style={{ 
              backgroundImage: 'radial-gradient(#111 0.5px, transparent 0.5px)', 
              backgroundSize: '20px 20px' 
            }} />
            
            {/* Visualizing the "Green City" Shape from reference */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-3/4 h-3/4 opacity-80 rotate-[-15deg] scale-110">
                <svg viewBox="0 0 500 400" className="w-full h-full text-[#66bb6a]">
                  <path fill="currentColor" d="M100,200 L150,150 L250,120 L350,140 L450,200 L420,300 L300,350 L150,320 Z" />
                  <path fill="#4caf50" d="M150,180 L200,160 L280,150 L320,170 L380,210 L350,280 L250,310 L180,280 Z" />
                  <rect x="50" y="220" width="80" height="20" fill="#f44336" opacity="0.6" transform="rotate(10 90 230)" />
                  <rect x="70" y="250" width="60" height="15" fill="#2196f3" opacity="0.6" transform="rotate(10 100 257)" />
                </svg>
              </div>
            </div>
            
            {/* Map Labels */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-12 text-[10px] text-muted-foreground font-bold">
              <span>Al Jamiah</span>
              <span>Al Mursalat</span>
              <span>Al Jamiah Road</span>
            </div>
          </div>
        </div>

        {/* Right Sidebar Stats */}
        <aside className="w-[320px] flex flex-col gap-6 overflow-y-auto pr-2">
          {/* Top Stats */}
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

          {/* Environment Metrics */}
          <div className="bg-white rounded-xl border border-[#efefef] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-black text-[#1a1a1a]">Label 12/68 Information</span>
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

            {/* Charts Placeholder */}
            <div className="mt-8 pt-8 border-t border-[#efefef] space-y-6">
              <div className="h-16 w-full flex items-end gap-1 px-2">
                {[40, 60, 45, 70, 50, 80, 65, 90, 75].map((h, i) => (
                  <div key={i} className="flex-1 bg-cyan-500/20 hover:bg-cyan-500/40 transition-colors" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="h-16 w-full flex items-end gap-1 px-2">
                {[30, 50, 80, 60, 40, 70, 90, 55, 45].map((h, i) => (
                  <div key={i} className="flex-1 bg-teal-500/40 hover:bg-teal-500/60 transition-colors" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>

            {/* Alert */}
            <div className="mt-8 bg-red-50 border border-red-100 rounded-lg p-4 flex items-center gap-4 group cursor-pointer hover:bg-red-100 transition-colors">
              <div className="flex-1">
                <h4 className="text-red-600 font-black text-xs uppercase mb-1">Alerts!</h4>
                <p className="text-red-700 text-sm font-bold leading-tight">High temperature</p>
                <p className="text-[10px] text-red-500 font-bold mt-1">Please Click here for Details</p>
              </div>
              <div className="relative">
                <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
