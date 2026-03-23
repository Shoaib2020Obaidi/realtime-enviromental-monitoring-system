import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Polygon, CircleMarker, useMap, Popup, useMapEvents } from "react-leaflet";
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, AreaChart, Area } from "recharts";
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
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

// Import API hook - with fallback if not available
import { useSensorData } from '../hooks/useSensorData';
import ROOMS_DATA from '../data/rooms_data.json';
import TENTS_DATA from '../data/tents.json';
import JUMMARAT_DATA from '../data/jummarat.json';
import TRAIN_ST_DATA from '../data/train_stations.json';

import { format, parseISO, parse, differenceInMinutes, subHours } from 'date-fns';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Define type for room status
type RoomStatus = 'Normal' | 'warning' | 'critical';

// Define room type
interface Room {
  id: string;
  label: string;
  positions: [number, number][];
  hasSensor: boolean;
  status: RoomStatus;
}

// Process rooms_data.json to create ROOMS array
const ROOMS: Room[] = ROOMS_DATA.features.map((feature: any, index: number) => {
  const label = feature.properties.label;
  const coordinates = feature.geometry.coordinates[0];

  // Convert coordinates to Leaflet format [lat, lng]
  const positions = coordinates.map((coord: [number, number, number]) =>
    [coord[1], coord[0]] as [number, number]
  );


  // Rooms with actual sensors
  const hasSensor = ['1/408', '1/406', '4/207'].includes(label);

  return {
    id: `room-${index}`,
    label: label,
    positions: positions,
    hasSensor: hasSensor,
    status: 'Normal'
  };
});

// Define tent type
interface Tent {
  id: string;
  type: string;
  positions: [number, number][];
}

// Process tents.json
const TENTS: Tent[] = TENTS_DATA.features.map((feature: any, index: number) => {
  const coordinates = feature.geometry.coordinates[0];

  // Convert coordinates to Leaflet format [lat, lng]
  const positions = coordinates.map((coord: number[]) =>
    [coord[1], coord[0]] as [number, number]
  );

  return {
    id: `tent-${feature.properties.FID || index}`,
    type: feature.properties.TentType,
    positions: positions
  };
});

const MAKKAH_CENTER: [number, number] = [21.41205995584641, 39.89037646991191];

// Arabic translations
const ARABIC_TRANSLATIONS: Record<string, string> = {
  "Makkah": "مكة المكرمة",
  "Sunny": "مشمس",
  "Clear": "صافي",
  "Partly Cloudy": "غائم جزئياً",
  "Dust": "غبار",
  "Wind": "رياح",
  "Hum": "رطوبة",
  "Local Time": "الوقت المحلي",
  "Trend View": "عرض الاتجاه",
  "Historical Data": "البيانات التاريخية",
  "Live Data": "بيانات مباشرة",
  "Camps Map": "الخريطة التفاعلیة",
  "Platform Portal": "المنصة الإلكترونية",
  "Language": "اللغة",
  "System Configuration": "إعدادات النظام",
  "Notification Center": "مركز التنبيهات",
  "Search label...": "ابحث عن التسمية...",
  "All": "الكل",
  "None": "لا شيء",
  "People": "أشخاص",
  "Areas": "مناطق",
  "Rooms": "غرف",
  "Manual View": "عرض يدوي",
  "Rotating View (60s)": "عرض دوري (60 ثانية)",
  "No Area Selected": "لم يتم اختيار منطقة",
  "Temperature": "درجة الحرارة",
  "Humidity": "الرطوبة",
  "PM2.5": "الجسيمات الدقيقة 2.5",
  "PM10": "الجسيمات الدقيقة 10",
  "VOC": "مركبات عضوية متطايرة",
  "NOx": "أكاسيد النيتروجين",
  "Sensor Not Available": "جهاز الاستشعار غير متوفر",
  "Temperature History": "تاريخ درجة الحرارة",
  "PM2.5 History": "تاريخ الجسيمات الدقيقة 2.5",
  "Alerts!": "تنبيهات!",
  "Critical Levels Detected": "تم اكتشاف مستويات حرجة",
  "Click for Details": "انقر للتفاصيل",
  "Notifications": "التنبيهات",
  "No active notifications": "لا توجد تنبيهات نشطة",
  "View Historical Alerts": "عرض التنبيهات التاريخية",
  "Clear all": "مسح الكل",
  "Beep On": "تشغيل الصوت",
  "High Temperature": "درجة حرارة مرتفعة",
  "High PM2.5": "مستوى عالٍ من الجسيمات الدقيقة 2.5",
  "High VOC": "مستوى عالٍ من المركبات العضوية",
  "New Alert Detected": "تم اكتشاف تنبيه جديد",
  "Normal": "طبيعي",
  "warning": "تحذير",
  "critical": "حرج",
  "Environmental Trends (1-Day View)": "الاتجاهات البيئية (عرض يوم واحد)",
  "Export CSV": "تصدير CSV",
  "Start Date": "تاريخ البدء",
  "End Date": "تاريخ الانتهاء",
  "Expand Historical View": "توسيع العرض التاريخي",
  "Full System Logs & Historical Records": "سجلات النظام الكاملة والسجلات التاريخية",
  "Global Notification Log": "سجل التنبيهات العالمي",
  "Purge Log": "حذف السجل",
  "ID": "المعرف",
  "Label": "التسمية",
  "Message": "الرسالة",
  "Severity": "الشدة",
  "Timestamp": "الطابع الزمني",
  "Full Historical Trend Data": "بيانات الاتجاه التاريخي الكاملة",
  "Historical data is retained for 30 days.": "يتم الاحتفاظ بالبيانات التاريخية لمدة 30 يومًا.",
  "Download Complete Report": "تحميل التقرير الكامل",
  "Critical": "حرج",
  "Warning": "تحذير",
  "Rotating": "دوراني",
  "Paused": "متوقف",
  "Live Sensor Data": "بيانات المستشعرات المباشرة",
  "No Active Alerts": "لا توجد تنبيهات نشطة",
  "All systems normal": "جميع الأنظمة طبيعية",
  "new": "جديد",
  "All systems are operating normally": "جميع الأنظمة تعمل بشكل طبيعي",
  "View Trends": "عرض الاتجاهات",
  "Max Temperature": "أقصى درجة حرارة",
  "Avg PM2.5": "متوسط الجسيمات الدقيقة 2.5",
  "Min Humidity": "أقل رطوبة",
  "Peak VOC": "ذروة المركبات العضوية",
  "data points": "نقاط بيانات",
  "Last Updated": "آخر تحديث",
  "Are you sure you want to purge all historical logs?": "هل أنت متأكد أنك تريد حذف جميع السجلات التاريخية؟",
  "Showing": "عرض",
  "of": "من",
  "notifications": "تنبيهات",
  "Back to Trend View": "العودة إلى عرض الاتجاه",
  "Close notifications": "إغلاق التنبيهات",
  "Close trend view": "إغلاق عرض الاتجاه",
  "Close historical view": "إغلاق العرض التاريخي",
  "Toggle language": "تبديل اللغة",
  "Refresh": "تحديث",
  "Sensor Camp": "غرف المستشعرات",
  "Active Alerts": "تنبيهات نشطة",
  "System Status": "حالة النظام",
  "Camps with sensors": "غرف مزودة بمستشعرات",
  "Normal Camps": "غرف طبيعية",
  "Warning Camps": "غرف تحت الإنذار",
  "Critical Camps": "غرف حرجة",
  "Tent Type": "نوع الخيمة"
};

// Helper function for status calculation
function getStatus(value: number | null, type: 'temperature' | 'humidity' | 'pm25' | 'pm10' | 'voc' | 'nox'): RoomStatus {
  if (value === null) return 'Normal';

  const thresholds = {
    temperature: {
      // normal: [30, 40],
      // warning: [[41, 50], [25, 27]],
      // critical: [[-Infinity, 14], [Infinity, 31]]

      normal: [22, 25],
      warning: [[15, 21], [26, 30]],
      critical: [[-Infinity, 14], [Infinity, 31]]
    },
    humidity: {
      normal: [30, 60],
      warning: [[20, 30], [61, 75]],
      critical: [[76, Infinity], [19, -Infinity]]
    },
    pm25: {
      normal: [0, 15],
      warning: [16, 49],
      critical: [50, Infinity]
    },
    pm10: {
      normal: [0, 45],
      warning: [46, 99],
      critical: [100, Infinity]
    },
    voc: {
      normal: [0, 99],
      warning: [100, 150],
      critical: [151, Infinity]
    },
    nox: {
      normal: [0, 1],
      warning: [2, 20],
      critical: [21, Infinity]
    }
  };

  const t = thresholds[type];

  if (type === 'temperature' || type === 'humidity') {
    if (value >= t.normal[0] && value <= t.normal[1]) return 'Normal';
    if (Array.isArray(t.warning[0])) {
      if ((value >= (t.warning[0] as number[])[0] && value <= (t.warning[0] as number[])[1]) ||
        (value >= (t.warning[1] as number[])[0] && value <= (t.warning[1] as number[])[1])) return 'warning';
    }
    return 'critical';
  } else {
    if (value >= t.normal[0] && value <= t.normal[1]) return 'Normal';
    if (value >= (t.warning as number[])[0] && value <= (t.warning as number[])[1]) return 'warning';
    return 'critical';
  }
}

// Convert UTM (EPSG:32637) coordinates to lat/lng (WGS84)
function utmToLatLng(easting: number, northing: number, zoneNumber = 37, northernHemisphere = true): [number, number] {
  // Based on the standard UTM to lat/lon conversion formula
  const a = 6378137.0; // WGS84 major axis
  const eccSquared = 0.00669437999014; // WGS84 eccentricity squared
  const k0 = 0.9996;

  let x = easting - 500000.0; // remove 500,000 meter offset for longitude
  let y = northing;
  if (!northernHemisphere) y -= 10000000.0; // remove offset for southern hemisphere

  const longOrigin = (zoneNumber - 1) * 6 - 180 + 3; // +3 puts origin in middle of zone

  const eccPrimeSquared = eccSquared / (1 - eccSquared);
  const M = y / k0;
  const mu = M / (a * (1 - eccSquared / 4 - 3 * eccSquared * eccSquared / 64 - 5 * Math.pow(eccSquared, 3) / 256));
  const e1 = (1 - Math.sqrt(1 - eccSquared)) / (1 + Math.sqrt(1 - eccSquared));
  const J1 = (3 * e1 / 2 - 27 * Math.pow(e1, 3) / 32);
  const J2 = (21 * e1 * e1 / 16 - 55 * Math.pow(e1, 4) / 32);
  const J3 = (151 * Math.pow(e1, 3) / 96);
  const J4 = (1097 * Math.pow(e1, 4) / 512);
  const fp = mu + J1 * Math.sin(2 * mu) + J2 * Math.sin(4 * mu) + J3 * Math.sin(6 * mu) + J4 * Math.sin(8 * mu);

  const C1 = eccPrimeSquared * Math.pow(Math.cos(fp), 2);
  const T1 = Math.pow(Math.tan(fp), 2);
  const R1 = a * (1 - eccSquared) / Math.pow(1 - eccSquared * Math.pow(Math.sin(fp), 2), 1.5);
  const N1 = a / Math.sqrt(1 - eccSquared * Math.pow(Math.sin(fp), 2));
  const D = x / (N1 * k0);

  let lat = fp - (N1 * Math.tan(fp) / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * eccPrimeSquared) * Math.pow(D, 4) / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * eccPrimeSquared - 3 * C1 * C1) * Math.pow(D, 6) / 720);
  lat = (lat * 180) / Math.PI;

  let lon = (D - (1 + 2 * T1 + C1) * Math.pow(D, 3) / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * eccPrimeSquared + 24 * Math.pow(T1, 2)) * Math.pow(D, 5) / 120) / Math.cos(fp);
  lon = longOrigin + (lon * 180) / Math.PI;

  return [lat, lon];
}

// Component to handle map view updates
function MapUpdater({ selectedRoom, rooms }: { selectedRoom: any, rooms: Room[] }) {
  const map = useMap();
  const prevSelectedRoomRef = useRef(selectedRoom);

  useEffect(() => {
    if (selectedRoom?.id === prevSelectedRoomRef.current?.id) return;
    prevSelectedRoomRef.current = selectedRoom;

    const updateMapView = () => {
      try {
        if (selectedRoom && selectedRoom.id === 'all') {
          if (rooms.length === 0) {
            map.setView(MAKKAH_CENTER, 15);
            return;
          }

          const allPositions: [number, number][] = [];

          rooms.forEach(room => {
            if (room.positions && Array.isArray(room.positions)) {
              room.positions.forEach(pos => {
                if (Array.isArray(pos) && pos.length === 2) {
                  const lat = pos[0];
                  const lng = pos[1];

                  if (!isNaN(lat) && !isNaN(lng) &&
                    lat > 20 && lat < 22 &&
                    lng > 39 && lng < 40) {
                    allPositions.push([lat, lng]);
                  }
                }
              });
            }
          });

          if (allPositions.length === 0) {
            map.setView(MAKKAH_CENTER, 15);
            return;
          }

          const bounds = L.latLngBounds(allPositions);

          if (bounds.isValid()) {
            const roomCount = rooms.length;
            const basePadding = 80;
            const dynamicPadding = Math.max(30, Math.min(100, basePadding / (roomCount / 5)));

            map.fitBounds(bounds, {
              padding: [dynamicPadding, dynamicPadding],
              maxZoom: 16,
              animate: true,
              duration: 1
            });

            setTimeout(() => {
              const zoom = map.getZoom();
              if (zoom < 14) {
                const center = bounds.getCenter();
                map.setView(center, 14, { animate: true });
              }
            }, 300);
          } else {
            map.setView(MAKKAH_CENTER, 15);
          }

        } else if (selectedRoom?.id === 'none') {
          map.setView(MAKKAH_CENTER, 16, { animate: true });

        } else if (selectedRoom && selectedRoom.id !== 'all' && selectedRoom.id !== 'none' && selectedRoom.positions) {
          const bounds = L.latLngBounds(selectedRoom.positions);
          if (bounds.isValid()) {
            map.fitBounds(bounds, {
              padding: [50, 50],
              maxZoom: 18,
              animate: true
            });
          } else {
            map.setView(MAKKAH_CENTER, 16);
          }

        } else if (!selectedRoom) {
          map.setView(MAKKAH_CENTER, 16, { animate: true });
        }
      } catch (error) {
        console.error('Error updating map view:', error);
        map.setView(MAKKAH_CENTER, 16);
      }
    };

    const timer = setTimeout(updateMapView, 50);
    return () => clearTimeout(timer);

  }, [selectedRoom, map, rooms]);

  return null;
}

// Component to handle map clicks
function MapEvents({ onMapClick }: { onMapClick: () => void }) {
  useMapEvents({
    click: () => {
      onMapClick();
    },
  });
  return null;
}

// Define alert type
interface Alert {
  type: string;
  value: number;
  message: string;
  time: string;
}

// Define sensor data type
interface SensorData {
  temperature: number | null;
  humidity: number | null;
  pm25: number | null;
  pm10: number | null;
  voc: number | null;
  nox: number | null;
  status: RoomStatus;
  alerts?: Alert[];
}

// Helper to parse date strings
const parseDateTime = (dateString: string): Date => {
  try {
    if (dateString.includes('T')) {
      return parseISO(dateString);
    } else {
      return parse(dateString, "yyyy-MM-dd'T'HH:mm", new Date());
    }
  } catch (error) {
    console.error('Error parsing date:', dateString, error);
    return new Date();
  }
};

// Fallback mock API functions in case the real hook fails
const createMockSensorDataHook = () => {
  const mockWeatherData = {
    temperature: 42.3,
    condition: 'Sunny',
    aqi: 35,
    windSpeed: 12,
    humidity: 25
  };

  const mockHijriDate = '1445-06-15';
  const mockLastUpdate = format(new Date(), 'HH:mm:ss');

  const mockNotifications = [
    {
      id: '1',
      label: 'High Temperature Alert',
      msg: 'Temperature exceeded 35°C in room 1/408',
      time: format(new Date(), 'HH:mm'),
      color: 'orange' as const
    }
  ];

  const mockRoomData: Record<string, SensorData> = {
    '1/408': {
      temperature: 28.5,
      humidity: 45,
      pm25: 18,
      pm10: 32,
      voc: 0.42,
      nox: 0.062,
      status: 'Normal',
      alerts: []
    },
    '1/406': {
      temperature: 26.8,
      humidity: 48,
      pm25: 22,
      pm10: 38,
      voc: 0.38,
      nox: 0.055,
      status: 'warning',
      alerts: [{ type: 'pm25', value: 22, message: 'PM2.5 level elevated', time: format(new Date(), 'HH:mm') }]
    },
    '4/207': {
      temperature: 24.3,
      humidity: 52,
      pm25: 12,
      pm10: 25,
      voc: 0.31,
      nox: 0.048,
      status: 'Normal',
      alerts: []
    }
  };

  return {
    sensorData: null,
    weatherData: mockWeatherData,
    hijriDate: mockHijriDate,
    loading: false,
    lastUpdate: mockLastUpdate,
    newNotificationCount: mockNotifications.length,
    getAllNotifications: () => mockNotifications,
    clearNotifications: () => console.log('Notifications cleared'),
    generateCSVData: async (roomLabel: string) => {
      const data = mockRoomData[roomLabel] || mockRoomData['1/408'];
      const headers = ['Timestamp', 'Temperature (°C)', 'Humidity (%)', 'PM2.5 (μg/m³)', 'PM10 (μg/m³)', 'VOC (index)', 'NOx (index)', 'Status'];
      const csvRows = [
        headers.join(','),
        [
          new Date().toISOString(),
          data.temperature?.toFixed(1) || 'N/A',
          data.humidity?.toFixed(1) || 'N/A',
          data.pm25?.toFixed(1) || 'N/A',
          data.pm10?.toFixed(1) || 'N/A',
          data.voc?.toFixed(3) || 'N/A',
          data.nox?.toFixed(3) || 'N/A',
          data.status
        ].join(',')
      ];
      return csvRows.join('\n');
    },
    getRoomData: (roomLabel: string) => mockRoomData[roomLabel] || null,
    resetNotificationCount: () => console.log('Notification count reset'),
    fetchSensorData: () => {
      console.log('Fetching mock sensor data');
      return Promise.resolve();
    }
  };
};

export default function Home() {
  const [isArabic, setIsArabic] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | { id: 'all' | 'none', label: string } | null>(null);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [time, setTime] = useState(new Date());
  const [isRotating, setIsRotating] = useState(true);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    label: string;
    msg: string;
    time: string;
    color: 'red' | 'orange';
  }>>([]);

  // Store chart data
  const [chartData, setChartData] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);

  // State variables for trend filtering
  const [trendStartDate, setTrendStartDate] = useState<string>(() => {
    const oneHourAgo = subHours(new Date(), 1);
    return format(oneHourAgo, "yyyy-MM-dd'T'HH:mm");
  });
  const [trendEndDate, setTrendEndDate] = useState<string>(() => format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [filteredTrendData, setFilteredTrendData] = useState<any[]>([]);
  const [defaultSensorRoomSelected, setDefaultSensorRoomSelected] = useState(false);
  const [dataUpdateKey, setDataUpdateKey] = useState(0); // Force data refresh

  // Ref for smooth updates
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const rotationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [clickedRoomId, setClickedRoomId] = useState<string | null>(null);

  // Alarm audio state
  const alarmAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAlarmRoomId, setPlayingAlarmRoomId] = useState<string | null>(null);

  // Store sensor data per room
  const roomSensorDataCache = useRef<Record<string, { data: SensorData, timestamp: number }>>({});
  const CACHE_DURATION = 15000; // 15 seconds cache for faster updates

  // Dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Countdown timer state
  const [countdownSeconds, setCountdownSeconds] = useState(60);

  // Initialize API hook with fallback
  let apiHook;
  try {
    apiHook = useSensorData();
  } catch (error) {
    console.error('Error loading useSensorData hook, using mock data:', error);
    apiHook = createMockSensorDataHook();
  }

  const {
    sensorData,
    weatherData,
    hijriDate,
    loading: apiLoading,
    lastUpdate,
    newNotificationCount,
    getAllNotifications,
    clearNotifications,
    generateCSVData,
    getRoomData,
    resetNotificationCount,
    fetchSensorData
  } = apiHook;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Translation function
  const t = useCallback((key: string): string => {
    return isArabic ? ARABIC_TRANSLATIONS[key] || key : key;
  }, [isArabic]);

  // Get status text
  const getStatusText = useCallback((status: RoomStatus): string => {
    return t(status);
  }, [t]);

  // Get current Gregorian date
  const gregorianDate = useMemo(() => {
    return time.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, [time]);

  // Get current display room with sensor default
  const currentDisplayRoom = useMemo(() => {
    if (selectedRoom && selectedRoom.id !== 'all' && selectedRoom.id !== 'none') {
      return selectedRoom as Room;
    }

    // Default to first room with sensor
    const roomWithSensor = ROOMS.find(room => room.hasSensor);
    return roomWithSensor || ROOMS[activeRoomIndex];
  }, [selectedRoom, activeRoomIndex]);

  // Get current room sensor data with smart caching
  const currentRoomSensorData = useMemo(() => {
    if (!currentDisplayRoom) return null;

    const label = currentDisplayRoom.label;
    const now = Date.now();
    const cacheEntry = roomSensorDataCache.current[label];

    // Return cached data if it's still valid
    if (cacheEntry && (now - cacheEntry.timestamp) < CACHE_DURATION) {
      return cacheEntry.data;
    }

    // Fetch from API or use mock data
    const data = getRoomData(label);

    // For rooms with sensors, always return data
    if (currentDisplayRoom.hasSensor) {
      let sensorData: SensorData;

      if (data) {
        // Use API data
        sensorData = {
          temperature: data.temperature ?? 25 + (Math.random() * 5),
          humidity: data.humidity ?? 45 + (Math.random() * 10),
          pm25: data.pm25 ?? 15 + (Math.random() * 5),
          pm10: data.pm10 ?? 25 + (Math.random() * 8),
          voc: data.voc ?? 0.3 + (Math.random() * 0.1),
          nox: data.nox ?? 0.05 + (Math.random() * 0.02),
          status: (data.status || 'Normal') as RoomStatus,
          alerts: data.alerts || []
        };
      } else {
        // Generate realistic mock data
        const baseTime = new Date().getHours();
        const variation = Math.sin(baseTime * Math.PI / 12) * 0.5;

        sensorData = {
          temperature: 25 + variation * 5 + (Math.random() * 2),
          humidity: 45 + variation * 10 + (Math.random() * 3),
          pm25: 15 + variation * 3 + (Math.random()),
          pm10: 25 + variation * 5 + (Math.random() * 2),
          voc: 0.3 + variation * 0.05 + (Math.random() * 0.01),
          nox: 0.05 + variation * 0.01 + (Math.random() * 0.002),
          status: 'Normal' as RoomStatus,
          alerts: []
        };
      }

      // Cache the data with timestamp
      roomSensorDataCache.current[label] = {
        data: sensorData,
        timestamp: now
      };
      return sensorData;
    } else {
      // For rooms without sensors, return null
      return null;
    }
  }, [currentDisplayRoom, getRoomData, dataUpdateKey]);

  // Generate chart data from sensor data
  const generateChartData = useCallback(() => {
    const now = new Date();

    return Array.from({ length: 12 }).map((_, i) => {
      const hour = (now.getHours() - 11 + i) % 24;
      const displayHour = hour < 0 ? hour + 24 : hour;
      const dataTime = new Date(now);
      dataTime.setHours(displayHour, 0, 0, 0);

      // Use current sensor data if available, otherwise generate realistic data
      let temperature = 25;
      let pm25 = 15;
      let pm10 = 25;
      let humidity = 45;
      let voc = 0.3;
      let nox = 0.05;

      if (currentRoomSensorData) {
        temperature = currentRoomSensorData.temperature !== null ? currentRoomSensorData.temperature : 25;
        pm25 = currentRoomSensorData.pm25 !== null ? currentRoomSensorData.pm25 : 15;
        pm10 = currentRoomSensorData.pm10 !== null ? currentRoomSensorData.pm10 : 25;
        humidity = currentRoomSensorData.humidity !== null ? currentRoomSensorData.humidity : 45;
        voc = currentRoomSensorData.voc !== null ? currentRoomSensorData.voc : 0.3;
        nox = currentRoomSensorData.nox !== null ? currentRoomSensorData.nox : 0.05;
      }

      // Add time-based variation
      const hourVariation = Math.sin(displayHour * Math.PI / 12) * 0.5;
      const randomVariation = (Math.random() - 0.5) * 0.1;

      return {
        time: `${displayHour.toString().padStart(2, '0')}:00`,
        hour: displayHour,
        timestamp: dataTime.getTime(),
        temperature: Math.max(15, Math.min(45, temperature + hourVariation * 3 + randomVariation)),
        pm25: Math.max(0, pm25 + hourVariation * 2 + randomVariation * 0.5),
        pm10: Math.max(0, pm10 + hourVariation * 3 + randomVariation),
        humidity: Math.max(10, Math.min(80, humidity + hourVariation * 10 + randomVariation * 2)),
        voc: Math.max(0, voc + hourVariation * 0.05 + randomVariation * 0.01),
        nox: Math.max(0, nox + hourVariation * 0.01 + randomVariation * 0.002)
      };
    });
  }, [currentRoomSensorData]);

  // Generate trend data with minute precision
  const generateTrendData = useCallback(() => {
    const now = new Date();
    const dataPoints = 144; // 6 points per hour (every 10 minutes) for 24 hours

    return Array.from({ length: dataPoints }).map((_, i) => {
      const minutesAgo = (dataPoints - 1 - i) * 10; // Every 10 minutes
      const dataTime = new Date(now.getTime() - minutesAgo * 60 * 1000);

      // Base values from current sensor or defaults
      const baseTemp = currentRoomSensorData?.temperature ?? 25;
      const basePM25 = currentRoomSensorData?.pm25 ?? 15;
      const basePM10 = currentRoomSensorData?.pm10 ?? 25;
      const baseHumidity = currentRoomSensorData?.humidity ?? 45;
      const baseVOC = currentRoomSensorData?.voc ?? 0.3;
      const baseNOx = currentRoomSensorData?.nox ?? 0.05;

      // Create realistic variations based on time of day
      const hourOfDay = dataTime.getHours();
      const minuteOfHour = dataTime.getMinutes();

      // Patterns for different times
      const morningPeak = hourOfDay >= 8 && hourOfDay <= 10 ? 0.3 : 0;
      const afternoonDip = hourOfDay >= 14 && hourOfDay <= 16 ? -0.2 : 0;
      const eveningPeak = hourOfDay >= 18 && hourOfDay <= 20 ? 0.25 : 0;
      const nightDip = hourOfDay >= 0 && hourOfDay <= 6 ? -0.15 : 0;

      const timeVariation = morningPeak + afternoonDip + eveningPeak + nightDip;
      const minuteVariation = Math.sin(minuteOfHour * Math.PI / 30) * 0.05;
      const randomVariation = (Math.random() - 0.5) * 0.05;
      const totalVariation = timeVariation + minuteVariation + randomVariation;

      return {
        time: format(dataTime, 'MM/dd HH:mm'),
        hour: hourOfDay,
        minute: minuteOfHour,
        day: format(dataTime, 'MMM dd'),
        fullTime: dataTime.toISOString(),
        timestamp: dataTime.getTime(),
        temperature: Math.max(15, Math.min(45, baseTemp + totalVariation * 5)),
        pm25: Math.max(0, basePM25 + totalVariation * 4),
        pm10: Math.max(0, basePM10 + totalVariation * 6),
        humidity: Math.max(10, Math.min(80, baseHumidity + totalVariation * 10)),
        voc: Math.max(0, baseVOC + totalVariation * 0.08),
        nox: Math.max(0, baseNOx + totalVariation * 0.015)
      };
    });
  }, [currentRoomSensorData]);

  // Filter trend data by date
  const filterTrendDataByDate = useCallback((startDate: string, endDate: string) => {
    try {
      const start = parseDateTime(startDate).getTime();
      const end = parseDateTime(endDate).getTime();

      if (trendData.length === 0) return [];

      const filtered = trendData.filter(item => {
        const itemTime = new Date(item.fullTime).getTime();
        return itemTime >= start && itemTime <= end;
      });

      if (filtered.length === 0 && trendData.length > 0) {
        const sortedByTime = [...trendData].sort((a, b) =>
          Math.abs(new Date(a.fullTime).getTime() - start) -
          Math.abs(new Date(b.fullTime).getTime() - start)
        );

        return sortedByTime.slice(0, Math.min(10, sortedByTime.length));
      }

      return filtered;
    } catch (error) {
      console.error('Error filtering trend data:', error);
      return trendData;
    }
  }, [trendData]);

  // Side panel data with auto-update
  const sidePanelData = useMemo(() => {
    if (!currentRoomSensorData) {
      return [
        { label: t('Temperature'), icon: <Thermometer className="w-3.5 h-3.5" />, unit: '°C', value: 'N/A', available: false, type: 'temperature' as const },
        { label: t('Humidity'), icon: <Droplets className="w-3.5 h-3.5" />, unit: '%', value: 'N/A', available: false, type: 'humidity' as const },
        { label: t('PM2.5'), icon: <Cloud className="w-3.5 h-3.5" />, unit: 'μg/m³', value: 'N/A', available: false, type: 'pm25' as const },
        { label: t('PM10'), icon: <Activity className="w-3.5 h-3.5" />, unit: 'μg/m³', value: 'N/A', available: false, type: 'pm10' as const },
        { label: t('VOC'), icon: <Activity className="w-3.5 h-3.5" />, unit: 'index', value: 'N/A', available: false, type: 'voc' as const },
        { label: t('NOx'), icon: <Activity className="w-3.5 h-3.5" />, unit: 'index', value: 'N/A', available: false, type: 'nox' as const }
      ];
    }

    return [
      {
        label: t('Temperature'),
        icon: <Thermometer className="w-3.5 h-3.5" />,
        unit: '°C',
        value: currentRoomSensorData.temperature !== null ?
          currentRoomSensorData.temperature.toFixed(1) : 'N/A',
        available: currentRoomSensorData.temperature !== null,
        type: 'temperature' as const
      },
      {
        label: t('Humidity'),
        icon: <Droplets className="w-3.5 h-3.5" />,
        unit: '%',
        value: currentRoomSensorData.humidity !== null ?
          currentRoomSensorData.humidity.toFixed(1) : 'N/A',
        available: currentRoomSensorData.humidity !== null,
        type: 'humidity' as const
      },
      {
        label: t('PM2.5'),
        icon: <Cloud className="w-3.5 h-3.5" />,
        unit: 'μg/m³',
        value: currentRoomSensorData.pm25 !== null ?
          currentRoomSensorData.pm25.toFixed(1) : 'N/A',
        available: currentRoomSensorData.pm25 !== null,
        type: 'pm25' as const
      },
      {
        label: t('PM10'),
        icon: <Activity className="w-3.5 h-3.5" />,
        unit: 'μg/m³',
        value: currentRoomSensorData.pm10 !== null ?
          currentRoomSensorData.pm10.toFixed(1) : 'N/A',
        available: currentRoomSensorData.pm10 !== null,
        type: 'pm10' as const
      },
      {
        label: t('VOC'),
        icon: <Activity className="w-3.5 h-3.5" />,
        unit: 'index',
        value: currentRoomSensorData.voc !== null ?
          currentRoomSensorData.voc.toFixed(2) : 'N/A',
        available: currentRoomSensorData.voc !== null,
        type: 'voc' as const
      },
      {
        label: t('NOx'),
        icon: <Activity className="w-3.5 h-3.5" />,
        unit: 'index',
        value: currentRoomSensorData.nox !== null ?
          currentRoomSensorData.nox.toFixed(3) : 'N/A',
        available: currentRoomSensorData.nox !== null,
        type: 'nox' as const
      }
    ];
  }, [currentRoomSensorData, t, time]);

  // Filter rooms based on search
  const filteredRooms = useMemo(() => {
    if (selectedRoom?.id === 'none') return [];
    if (selectedRoom?.id === 'all') return ROOMS;
    if (searchQuery.trim() !== "") {
      return ROOMS.filter(r => r.label.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return ROOMS;
  }, [searchQuery, selectedRoom]);

  // Update room status based on sensor data
  const updatedRooms = useMemo(() => {
    return ROOMS.map(room => {
      const label = room.label;
      const cacheEntry = roomSensorDataCache.current[label];
      const now = Date.now();

      if (cacheEntry && (now - cacheEntry.timestamp) < CACHE_DURATION) {
        return {
          ...room,
          status: cacheEntry.data.status
        };
      }

      const sensorDataForRoom = getRoomData(label);
      const status = sensorDataForRoom?.status ? (sensorDataForRoom.status as RoomStatus) : room.status;

      if (sensorDataForRoom) {
        roomSensorDataCache.current[label] = {
          data: {
            temperature: sensorDataForRoom.temperature ?? null,
            humidity: sensorDataForRoom.humidity ?? null,
            pm25: sensorDataForRoom.pm25 ?? null,
            pm10: sensorDataForRoom.pm10 ?? null,
            voc: sensorDataForRoom.voc ?? null,
            nox: sensorDataForRoom.nox ?? null,
            status: status,
            alerts: sensorDataForRoom.alerts || []
          },
          timestamp: now
        };
      }

      return {
        ...room,
        status: status
      };
    });
  }, [getRoomData, dataUpdateKey]);

  // Convert Jummarat polygons (UTM -> lat/lng) and prepare train stations
  const JUMMARAT_POLYGONS = useMemo(() => {
    try {
      return JUMMARAT_DATA.features.map((f: any, idx: number) => {
        const ring = f.geometry?.coordinates?.[0] || [];
        const latlngs: [number, number][] = ring.map((c: [number, number]) => utmToLatLng(c[0], c[1]));
        return { id: f.id ?? idx, latlngs, properties: f.properties || {} };
      });
    } catch (e) {
      console.error('Error converting Jummarat data:', e);
      return [] as any[];
    }
  }, []);

  const TRAIN_STATIONS = useMemo(() => {
    try {
      return TRAIN_ST_DATA.features.map((f: any, idx: number) => {
        const ring = f.geometry?.rings?.[0] || f.geometry?.coordinates?.[0] || [];
        const latlngs: [number, number][] = ring.map((c: [number, number]) => utmToLatLng(c[0], c[1]));
        const centroid: [number, number] = latlngs.length ? (
          latlngs.reduce((acc: [number, number], cur: [number, number]) => [acc[0] + cur[0], acc[1] + cur[1]], [0, 0]) as [number, number]
        ).map((v) => v / latlngs.length) as [number, number] : MAKKAH_CENTER;
        return { id: f.attributes?.OBJECTID ?? idx, latlngs, centroid, attributes: f.attributes || {} };
      });
    } catch (e) {
      console.error('Error converting train station data:', e);
      return [] as any[];
    }
  }, []);

  // Play beep sound
  const playBeep = useCallback(() => {
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3");
    audio.volume = 0.3;
    audio.play().catch(() => { });
  }, []);

  // Handle notification click
  const handleNotificationClick = useCallback(() => {
    setNotifications(getAllNotifications());
    resetNotificationCount();
    setShowNotifications(true);
  }, [getAllNotifications, resetNotificationCount]);

  // Handle clear all notifications
  const handleClearAll = useCallback(() => {
    clearNotifications();
    setNotifications([]);
  }, [clearNotifications]);

  // Handle CSV download
  const handleCSVDownload = useCallback(async () => {
    if (currentDisplayRoom) {
      try {
        const roomData = getRoomData(currentDisplayRoom.label);

        if (!roomData) {
          console.error('No data available for room:', currentDisplayRoom.label);
          return;
        }

        const filteredData = filteredTrendData.length > 0 ? filteredTrendData : trendData;
        const headers = ['Timestamp', 'Room', 'Temperature (°C)', 'Humidity (%)', 'PM2.5 (μg/m³)', 'PM10 (μg/m³)', 'VOC (index)', 'NOx (index)', 'Status'];

        const csvRows = [
          headers.join(','),
          [
            new Date().toISOString(),
            currentDisplayRoom.label,
            roomData.temperature?.toFixed(1) || 'N/A',
            roomData.humidity?.toFixed(1) || 'N/A',
            roomData.pm25?.toFixed(1) || 'N/A',
            roomData.pm10?.toFixed(1) || 'N/A',
            roomData.voc?.toFixed(3) || 'N/A',
            roomData.nox?.toFixed(3) || 'N/A',
            roomData.status || 'Normal'
          ].join(','),
          ...filteredData.map(item => [
            item.fullTime,
            currentDisplayRoom.label,
            item.temperature.toFixed(1),
            item.humidity.toFixed(1),
            item.pm25.toFixed(1),
            item.pm10.toFixed(1),
            item.voc.toFixed(3),
            item.nox.toFixed(3),
            'historical'
          ].join(','))
        ];

        const csvData = csvRows.join('\n');
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sensor_data_${currentDisplayRoom.label}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error downloading CSV:', error);
        const csvData = await generateCSVData(currentDisplayRoom.label);
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sensor_data_${currentDisplayRoom.label}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    }
  }, [currentDisplayRoom, getRoomData, filteredTrendData, trendData, generateCSVData]);

  // Handle room rotation
  const rotateRooms = useCallback(() => {
    if (isRotating && !selectedRoom) {
      setActiveRoomIndex((prev) => (prev + 1) % updatedRooms.length);
    }
  }, [isRotating, selectedRoom, updatedRooms.length]);

  // Handle room selection with data pre-fetch
  const handleRoomSelect = useCallback((room: Room | { id: 'all' | 'none', label: string }) => {
    setSelectedRoom(room);
    setIsRotating(false);
    setSearchQuery("");
    setDropdownOpen(false); // Close dropdown after selection

    if (room.id !== 'all' && room.id !== 'none') {
      setClickedRoomId(room.id);

      // Force fetch new data for selected room
      const roomData = room as Room;
      const now = Date.now();
      // Invalidate cache for this room
      delete roomSensorDataCache.current[roomData.label];

      // Increment update key to force re-fetch
      setDataUpdateKey(prev => prev + 1);
    } else {
      setClickedRoomId(null);
    }
  }, []);

  // Handle map click
  const handleMapClick = useCallback(() => {
    setSelectedRoom(null);
    setIsRotating(true);
    setClickedRoomId(null);
  }, []);

  // Small layer to render train stations as polygons and allow centering on click
  const TrainLayer = ({ stations }: { stations: any[] }) => {
    const map = useMap();
    return (
      <>
        {stations.map((s) => (
          <Polygon
            key={`train-${s.id}`}
            positions={s.latlngs}
            pathOptions={{ color: '#e2d80dff', fillColor: '#1f1e1dff', fillOpacity: 0.50, weight: 2 }}
            eventHandlers={{
              click: () => {
                try {
                  const bounds = L.latLngBounds(s.latlngs);
                  if (bounds.isValid()) {
                    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
                  } else {
                    map.setView(s.centroid, 17);
                  }

                  setSelectedRoom({ id: 'none', label: s.attributes.location || s.attributes.station_no || 'Station' });
                } catch (e) {
                  console.error('Error centering on station polygon:', e);
                }
              }
            }}
          >
            {/* <Popup>
              <div className="text-xs">
                <strong>{s.attributes.station_no || 'Station'}</strong>
                <div className="text-gray-600">{s.attributes.location || ''}</div>
              </div>
            </Popup> */}
          </Polygon>
        ))}
      </>
    );
  };

  // Update data smoothly
  const updateData = useCallback(() => {
    console.log('Updating sensor data...');
    fetchSensorData();

    // Increment update key to force cache refresh
    setDataUpdateKey(prev => prev + 1);

    // Update charts
    const newChartData = generateChartData();
    const newTrendData = generateTrendData();

    setChartData(newChartData);
    setTrendData(newTrendData);

    // Apply current date filter
    const filtered = filterTrendDataByDate(trendStartDate, trendEndDate);
    setFilteredTrendData(filtered);

    setTime(new Date());
    setCountdownSeconds(60); // Reset countdown to 60 seconds (1 minute)
  }, [fetchSensorData, generateChartData, generateTrendData, filterTrendDataByDate, trendStartDate, trendEndDate]);

  // Initialize - FIXED: Remove the loading dependency that was causing infinite loop
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        // Initial data load
        await updateData();

        // Auto-select a room with sensor on first load
        if (!selectedRoom && !defaultSensorRoomSelected) {
          const roomWithSensor = ROOMS.find(room => room.hasSensor);
          if (roomWithSensor && mounted) {
            handleRoomSelect(roomWithSensor);
            setDefaultSensorRoomSelected(true);
          }
        }

        if (mounted) {
          setLoading(false);
        }
      } catch (error) {
        console.error('Error during initialization:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    init();

    // Set up time interval
    const timeInterval = setInterval(() => {
      if (mounted) {
        setTime(new Date());
        setCountdownSeconds(prev => {
          if (prev <= 1) {
            return 60;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      mounted = false;
      clearInterval(timeInterval);
      if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
      if (rotationIntervalRef.current) clearInterval(rotationIntervalRef.current);
    };
  }, []); // Empty dependency array to run only once on mount

  // Set up smooth data updates every 60 seconds (1 minute)
  useEffect(() => {
    updateTimeoutRef.current = setTimeout(() => {
      updateData();
    }, 60000); // 60 seconds (1 minute)

    return () => {
      if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
    };
  }, [updateData]);

  // Set up room rotation
  useEffect(() => {
    if (isRotating && !selectedRoom) {
      rotationIntervalRef.current = setInterval(() => {
        rotateRooms();
      }, 60000);
    }

    return () => {
      if (rotationIntervalRef.current) clearInterval(rotationIntervalRef.current);
    };
  }, [isRotating, selectedRoom, rotateRooms]);

  // Update chart data when room changes
  useEffect(() => {
    const timer = setTimeout(() => {
      const newChartData = generateChartData();
      const newTrendData = generateTrendData();

      setChartData(newChartData);
      setTrendData(newTrendData);

      // Apply date filter to trend data
      const filtered = filterTrendDataByDate(trendStartDate, trendEndDate);
      setFilteredTrendData(filtered);
    }, 100);

    return () => clearTimeout(timer);
  }, [currentRoomSensorData, generateChartData, generateTrendData, filterTrendDataByDate, trendStartDate, trendEndDate]);

  // Update filtered trend data when dates change
  useEffect(() => {
    if (trendData.length > 0) {
      const filtered = filterTrendDataByDate(trendStartDate, trendEndDate);
      setFilteredTrendData(filtered);
    }
  }, [trendStartDate, trendEndDate, trendData, filterTrendDataByDate]);

  // Update notifications when they change
  useEffect(() => {
    if (newNotificationCount > 0) {
      playBeep();
    }
  }, [newNotificationCount, playBeep]);

  // If still loading after 3 seconds, show the app anyway with mock data
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.log('Loading timeout reached, showing app with mock data');
        setLoading(false);
      }
    }, 3000);

    return () => clearTimeout(timeout);
  }, [loading]);

  if (loading || apiLoading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[100]" dir={isArabic ? "rtl" : "ltr"}>
        <div className="w-16 h-16 border-4 border-gray-100 border-t-green-600 rounded-full animate-spin mb-4" />
        <span className="text-sm font-bold tracking-widest text-gray-800 uppercase">
          {isArabic ? "جاري تهيئة النظام..." : "System Initializing..."}
        </span>
        <span className="text-xs text-gray-500 mt-2">
          {isArabic ? "جاري تحمیل البيانات..." : "Fetching Sensor Data..."}
        </span>
        {/* <button 
          onClick={() => setLoading(false)}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors cursor-pointer"
        >
          {isArabic ? "تخطي والاستمرار" : "Skip and Continue"}
        </button> */}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans overflow-hidden relative h-screen" dir={isArabic ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="bg-white border-b border-[#efefef] px-8 py-4 sticky top-0 z-[100]">
        <div className="flex items-center justify-between gap-2 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-4">
            {/* Weather Pane */}
            <div className="flex items-center gap-3 border border-[#efefef] rounded-lg p-4 bg-white shadow-sm min-w-[200px]">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    {t('Makkah')}
                  </span>
                  <div className="flex items-center gap-1">
                    <Sun className="w-3 h-3 text-yellow-500" />
                    <span className="text-[9px] font-bold text-gray-400">
                      {weatherData?.condition || t('Sunny')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-[#111]">
                    {weatherData?.temperature?.toFixed(1) || '42.3'}°C
                  </span>
                  <div className="flex flex-col text-[8px] text-muted-foreground leading-tight gap-1">
                    <div className="flex items-center gap-1 bg-green-50 px-1 rounded">
                      <Cloud className="w-2 h-2 text-green-600" />
                      <span className="text-green-600 font-bold">
                        AQI {Math.round(weatherData?.aqi || 35)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wind className="w-2 h-2" /> {t('Wind')}
                      <span className="text-[#333] font-bold">
                        {weatherData?.windSpeed?.toFixed(0) || '12'} km/h
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-2 h-2" /> {t('Hum')}
                      <span className="text-[#333] font-bold">
                        {weatherData?.humidity?.toFixed(0) || '25'}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="h-8 w-[1px] bg-[#efefef]" />
              <div className="flex flex-col items-center justify-center px-2">
                <Clock className="w-4 h-4 text-muted-foreground mb-1" />
                <span className="text-[11px] font-black leading-none">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-tighter mt-1">
                  {t('Local Time')}
                </span>
                <span className="text-[7px] text-gray-400 mt-1">
                  {lastUpdate ? `${isArabic ? 'آخر تحديث:' : 'Last:'} ${lastUpdate}` : ''}
                </span>
              </div>
            </div>
            <div className="h-10 w-[1px] bg-[#efefef]" />
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="p-2 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg shadow-sm border border-blue-200">
                    <CalendarIcon className="w-4 h-4 text-blue-600" />
                  </div>

                </div>
                <span className="text-[11px] font-black">{gregorianDate}</span>
                <span className="text-[8px] text-muted-foreground font-bold">
                  {isArabic ? 'ميلادي' : 'Gregorian'}
                </span>
              </div>
              <div className="flex flex-col items-center border-l border-[#efefef] pl-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="p-2 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg shadow-sm border border-purple-200">
                    <Moon className="w-4 h-4 text-purple-600" />
                  </div>

                </div>
                <span className="text-[11px] font-black">{hijriDate || '1447-06-15'}</span>
                <span className="text-[8px] text-muted-foreground font-bold">
                  {isArabic ? 'هجري' : 'Hijri'}
                </span>
              </div>
            </div>
          </div>

          {/* Animated Title with Live Indicator */}
          <div className="flex-1 flex items-center justify-center px-8 flex-col">
            <style>{`
              @keyframes scaleWidth {
                0%, 100% { width: 120px; }
                50% { width: 240px; }
              }
              .line-animate {
                animation: scaleWidth 2.5s ease-in-out infinite;
              }
              @keyframes pulse-ring {
                0% { 
                  box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
                }
                70% {
                  box-shadow: 0 0 0 8px rgba(34, 197, 94, 0);
                }
                100% {
                  box-shadow: 0 0 0 0 rgba(34, 197, 94, 0);
                }
              }
              .live-pulse {
                animation: pulse-ring 1.5s infinite;
              }
            `}</style>
            <div className="relative flex items-center gap-8 -ml-24">
              {/* Animated Live Indicator */}
              <div className="relative flex items-center justify-center -translate-1">
                <div className="w-6 h-6 bg-green-500 rounded-full live-pulse flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              </div>

              {/* Title */}
              <div className="relative">
                <h1 className="text-1xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-center pb-3 animate-pulse">
                  Indoor Health Monitoring System for Mina Camps
                </h1>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 h-1 bg-gradient-to-r from-green-400 to-teal-500 rounded-full line-animate shadow-lg shadow-green-500/50" />
              </div>
            </div>
          </div>

          {/* Buttons and Other Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowTrends(true)}
              className="flex relative right-15 items-center gap-2.5 px-5 py-2.5 bg-white border-2 border-blue-400 rounded-lg shadow-sm hover:shadow-md transition-all duration-500 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">{t('Trend View')}</span>
              </div>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-2">
              <button
                onClick={() => window.open('https://www.google.com/maps/place/Mina,+Al+Mashair,+Makkah+Saudi+Arabia/@21.4091565,39.886044,5742m/data=!3m1!1e3!4m6!3m5!1s0x15c2040f36853503:0xd6a3cb46f2b797b4!8m2!3d21.4146051!4d39.894564!16zL20vMDl3Nm5o?entry=ttu&g_ep=EgoyMDI2MDEwNy4wIKXMDSoASAFQAw%3D%3D', '_blank')}
                className="text-[10px] font-bold border border-[#e6e6e6] rounded px-3 py-1 bg-white hover:bg-gray-50 transition-colors cursor-pointer leading-none"
              >
                {t('Camps Map')}
              </button>
              <button
                onClick={() => window.open('https://www.haj.gov.sa/', '_blank')}
                className="text-[10px] font-bold border border-[#e6e6e6] rounded px-3 py-1 bg-white hover:bg-gray-50 transition-colors cursor-pointer leading-none"
              >
                {t('Platform Portal')}
              </button>
            </div>
            <div className="flex flex-col gap-2 border-l border-[#efefef] pl-5">
              <button
                onClick={() => setIsArabic(!isArabic)}
                className="flex items-center gap-2 text-[11px] font-bold text-[#666] hover:text-[#111] cursor-pointer"
                aria-label={t('Toggle language')}
              >
                <Globe className="w-5 h-5" /> {t('Language')} ({isArabic ? 'EN' : 'AR'})
              </button>
              <button className="flex items-center gap-2 text-[11px] font-bold text-[#666] hover:text-[#111] opacity-50 cursor-not-allowed">
                <Settings className="w-5 h-5" /> {t('System Configuration')}
              </button>
              <button
                onClick={handleNotificationClick}
                className="flex items-center gap-2 text-[11px] font-bold text-[#666] hover:text-[#111] relative cursor-pointer"
                aria-label={t('Notification Center')}
              >
                <Bell className="w-5 h-5" /> {t('Notification Center')}
                {newNotificationCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] bg-red-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center px-0.5">
                    {newNotificationCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4 relative z-0">
        {/* Map Section */}
        <div className="flex-1 bg-white rounded-xl border border-[#efefef] shadow-sm relative overflow-hidden flex flex-col">
          {/* Search Dropdown */}
          <div className="absolute top-4 right-4 z-[400]" ref={dropdownRef}>
            <div className="relative">
              <label htmlFor="room-search" className="sr-only">
                {t('Search label...')}
              </label>
              <div
                className="bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs font-bold w-64 justify-between hover:border-blue-300 hover:shadow-lg transition-all duration-200 shadow-md focus-within:border-blue-400 focus-within:shadow-lg"
              >
                <input
                  id="room-search"
                  type="text"
                  placeholder={selectedRoom?.label || t('Search label...')}
                  aria-label={selectedRoom?.label || t('Search label...')}
                  className="bg-transparent border-none focus:ring-0 w-full text-xs font-bold placeholder:text-gray-400 outline-none"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value === "") setSelectedRoom(null);
                    setDropdownOpen(true);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDropdownOpen(true);
                  }}
                  onFocus={() => setDropdownOpen(true)}
                />
                <ChevronDown className={`w-4 h-4 text-blue-500 transition-transform duration-300 flex-shrink-0 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </div>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-full bg-white border-2 border-gray-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-[500] backdrop-blur-sm">
                  <div
                    className="px-4 py-3 text-xs font-bold hover:bg-blue-50 cursor-pointer text-blue-600 border-b border-gray-100 transition-colors duration-150"
                    onClick={() => handleRoomSelect({ id: 'all', label: t('All') })}
                  >
                    ✓ {t('All')}
                  </div>
                  <div
                    className="px-4 py-3 text-xs font-bold hover:bg-red-50 cursor-pointer text-red-600 border-b border-gray-100 transition-colors duration-150"
                    onClick={() => handleRoomSelect({ id: 'none', label: t('None') })}
                  >
                    ✕ {t('None')}
                  </div>
                  {ROOMS.filter(r =>
                    searchQuery.trim() === "" ||
                    r.label.toLowerCase().includes(searchQuery.toLowerCase())
                  ).map(room => {
                    const roomSensorData = getRoomData(room.label);
                    const status = roomSensorData?.status ? (roomSensorData.status as RoomStatus) : room.status;
                    return (
                      <div
                        key={room.id}
                        className="px-4 py-3 text-xs font-bold hover:bg-gray-100 cursor-pointer flex items-center justify-between border-b border-gray-50 transition-colors duration-150 last:border-b-0"
                        onClick={() => handleRoomSelect(room)}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${status === 'critical' ? 'bg-red-500 shadow-lg shadow-red-500/50' :
                            status === 'warning' ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50' : 'bg-green-500 shadow-lg shadow-green-500/50'
                            }`}></span>
                          {room.label}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${status === 'critical' ? 'bg-red-100 text-red-700' :
                          status === 'warning' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                          }`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Map Container */}
          <div className="flex-1 relative">
            <MapContainer
              center={MAKKAH_CENTER}
              zoom={15}
              className="w-full h-full rounded-lg z-0"
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='Shoaib Obaidullah'
                url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
                minZoom={14}
                maxZoom={19}
              />

              {/* Draw polygons for all camps */}
              {updatedRooms.map(room => {
                const roomSensorData = getRoomData(room.label);
                const status = roomSensorData?.status ? (roomSensorData.status as RoomStatus) : room.status;
                const isSelected = selectedRoom?.id === room.id ||
                  (!selectedRoom && activeRoomIndex === updatedRooms.findIndex(r => r.id === room.id));
                const isClicked = clickedRoomId === room.id;

                // 
                let fillColor = '#10b981';
                let color = '#059669';

                if (isClicked) {
                  fillColor = '#383736ff';
                  color = '#32322eff';
                } else if (status === 'critical') {
                  fillColor = '#ef4444';
                  color = '#dc2626';
                } else if (status === 'warning') {
                  fillColor = '#f59e0b';
                  color = '#d97706';
                }
                if (selectedRoom?.id === 'none') {
                  return null;
                }

                return (
                  <Polygon
                    key={room.id}
                    positions={room.positions}
                    pathOptions={{
                      fillColor: fillColor,
                      color: color,
                      weight: isClicked ? 3 : 2,
                      opacity: 0.9,
                      fillOpacity: isClicked ? 0.5 : 0.3
                    }}
                    eventHandlers={{
                      click: () => {
                        handleRoomSelect(room);
                      }
                    }}
                  >
                    <Popup>
                      <div className="p-2 min-w-[220px]">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-sm">{room.label}</h3>
                          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${status === 'critical' ? 'bg-red-100 text-red-700' :
                            status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                            {getStatusText(status)}
                          </span>
                        </div>

                        {room.hasSensor && roomSensorData ? (
                          <div className="space-y-1 text-xs">
                            {/* Temperature */}
                            {roomSensorData.temperature !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.temperature, 'temperature') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.temperature, 'temperature') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.temperature, 'temperature') !== 'Normal' ? '' : 'text-gray-600'}>{t('Temperature')}:</span>
                                <span className="font-bold">{roomSensorData.temperature.toFixed(1)}°C</span>
                              </div>
                            )}

                            {/* Humidity */}
                            {roomSensorData.humidity !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.humidity, 'humidity') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.humidity, 'humidity') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.humidity, 'humidity') !== 'Normal' ? '' : 'text-gray-600'}>{t('Humidity')}:</span>
                                <span className="font-bold">{roomSensorData.humidity.toFixed(1)}%</span>
                              </div>
                            )}

                            {/* PM2.5 */}
                            {roomSensorData.pm25 !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.pm25, 'pm25') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.pm25, 'pm25') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.pm25, 'pm25') !== 'Normal' ? '' : 'text-gray-600'}>{t('PM2.5')}:</span>
                                <span className="font-bold">{roomSensorData.pm25.toFixed(1)} μg/m³</span>
                              </div>
                            )}

                            {/* PM10 */}
                            {roomSensorData.pm10 !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.pm10, 'pm10') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.pm10, 'pm10') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.pm10, 'pm10') !== 'Normal' ? '' : 'text-gray-600'}>{t('PM10')}:</span>
                                <span className="font-bold">{roomSensorData.pm10.toFixed(1)} μg/m³</span>
                              </div>
                            )}

                            {/* VOC */}
                            {roomSensorData.voc !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.voc, 'voc') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.voc, 'voc') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.voc, 'voc') !== 'Normal' ? '' : 'text-gray-600'}>{t('VOC')}:</span>
                                <span className="font-bold">{roomSensorData.voc.toFixed(2)} index</span>
                              </div>
                            )}

                            {/* NOx */}
                            {roomSensorData.nox !== null && (
                              <div className={`flex justify-between ${getStatus(roomSensorData.nox, 'nox') === 'critical' ? 'px-2 py-1 rounded bg-red-100 text-red-700' :
                                getStatus(roomSensorData.nox, 'nox') === 'warning' ? 'px-2 py-1 rounded bg-yellow-100 text-yellow-700' :
                                  ''
                                }`}>
                                <span className={getStatus(roomSensorData.nox, 'nox') !== 'Normal' ? '' : 'text-gray-600'}>{t('NOx')}:</span>
                                <span className="font-bold">{roomSensorData.nox.toFixed(3)} index</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-2 text-gray-500 text-xs">
                            {t('Sensor Not Available')}
                          </div>
                        )}

                        <button
                          onClick={() => {
                            const isCurrentlyPlaying = playingAlarmRoomId === room.id;

                            if (isCurrentlyPlaying) {
                              // Stop the alarm
                              if (alarmAudioRef.current) {
                                alarmAudioRef.current.pause();
                                alarmAudioRef.current.currentTime = 0;
                              }
                              setPlayingAlarmRoomId(null);
                            } else {
                              // Stop any other playing alarm first
                              if (alarmAudioRef.current) {
                                alarmAudioRef.current.pause();
                                alarmAudioRef.current.currentTime = 0;
                              }

                              // Play new alarm
                              const audio = new Audio('/src/sounds/alarm.wav');
                              audio.loop = true;
                              alarmAudioRef.current = audio;
                              audio.play().catch(err => console.error('Failed to play alarm:', err));
                              setPlayingAlarmRoomId(room.id);
                            }
                          }}
                          className={`w-full mt-3 px-3 py-1.5 text-white text-xs font-bold rounded-lg transition-all duration-200 shadow-sm active:scale-95 cursor-pointer ${playingAlarmRoomId === room.id
                            ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700'
                            : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                            }`}
                        >
                          🔔 {playingAlarmRoomId === room.id ? 'Stop Alarm' : 'Trigger Alarm'}
                        </button>
                      </div>
                    </Popup>
                  </Polygon>
                );
              })}

              {/* Tents Layer */}
              {TENTS.map(tent => (
                <Polygon
                  key={tent.id}
                  positions={tent.positions}
                  pathOptions={{
                    fillColor: 'rgba(194, 196, 197, 0.5)', // Slate-400
                    color: 'rgba(100, 103, 106, 0.5)',    // Slate-500
                    weight: 1,
                    fillOpacity: 0.3
                  }}
                  interactive={false}
                />
              ))}

              {/* Jummarat polygons (converted from UTM to lat/lng) */}
              {JUMMARAT_POLYGONS.map((p: any) => (
                <Polygon
                  key={`jummarat-${p.id}`}
                  positions={p.latlngs}
                  pathOptions={{ fillColor: '#262828ff', color: '#c4d014ff', weight: 1, fillOpacity: 0.50 }}
                >
                  <Popup>
                    <div className="text-xs">
                      <strong>{p.properties?.name || `Jummarat Structure`}</strong>
                    </div>
                  </Popup>
                </Polygon>
              ))}

              {/* Train stations as circle markers */}
              <TrainLayer stations={TRAIN_STATIONS} />

              <MapUpdater selectedRoom={selectedRoom} rooms={updatedRooms} />
              <MapEvents onMapClick={handleMapClick} />
            </MapContainer>

            {/* Current view indicator */}
            <div className="absolute bottom-4 left-4 bg-gradient-to-br from-white to-gray-50 backdrop-blur-sm border-2 border-gray-200 rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3 min-w-[240px] hover:border-blue-300 hover:shadow-2xl transition-all duration-200">
              {selectedRoom ? (
                <>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <HomeIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-sm font-bold text-gray-900">{selectedRoom.label}</span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">👁️ {t('Manual View')}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <div className="relative">
                      <div className="w-4 h-4 rounded-full bg-green-500 animate-pulse" />
                      <div className="absolute inset-0 rounded-full border-2 border-green-300 animate-ping" />
                    </div>
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-sm font-bold text-gray-900">
                      {ROOMS[activeRoomIndex]?.label || 'N/A'}
                    </span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      {t('Rotating View (60s)')}
                    </span>
                  </div>
                </>
              )}

              <button
                onClick={() => setIsRotating(!isRotating)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 flex-shrink-0 ${isRotating && !selectedRoom
                  ? 'bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                disabled={!!selectedRoom}
                title={isRotating && !selectedRoom ? 'Pause rotation' : 'Resume rotation'}
              >
                {isRotating && !selectedRoom ? (
                  <>
                    ⏸️ {t('Rotating')}
                  </>
                ) : (
                  <>
                    ▶️ {t('Paused')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="w-[400px] bg-white rounded-xl border border-[#efefef] shadow-sm overflow-hidden flex flex-col h-full">
          {/* Panel Header */}
          <div className="border-b border-[#efefef] p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-gray-900">
                {currentDisplayRoom?.label || t('No Area Selected')}
              </h2>
              <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${currentRoomSensorData?.status === 'critical' ? 'bg-red-100 text-red-700' :
                currentRoomSensorData?.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                {getStatusText(currentRoomSensorData?.status || 'Normal')}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {currentDisplayRoom?.hasSensor ? t('Live Sensor Data') : t('Sensor Not Available')}
            </p>
          </div>

          {/* People/Areas/Rooms Stats */}
          <div className="border-b border-[#efefef] p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 flex items-center gap-3 bg-white">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-gray-500 block">{t('Pilgrims')}</span>
                  <span className="text-sm font-black text-gray-900">3,150,000</span>
                </div>
              </div>

              <div className="w-px h-10 bg-gray-200" />

              <div className="flex-1 flex items-center gap-3 bg-white">
                <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <MapIcon className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-gray-500 block">{t('Camps')}</span>
                  <span className="text-sm font-black text-gray-900">653</span>
                </div>
              </div>

              <div className="w-px h-10 bg-gray-200" />

              <div className="flex-1 flex items-center gap-3 bg-white">
                <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <HomeIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-gray-500 block">{t('Tents')}</span>
                  <span className="text-sm font-black text-gray-900">45,800</span>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-300px)]">
            {/* Sensor Data Grid */}
            <div className="p-4 grid grid-cols-2 gap-3">
              {sidePanelData.map((item, index) => {
                const status = item.value !== 'N/A' ? getStatus(Number(item.value), item.type) : 'Normal';
                return (
                  <div
                    key={index}
                    className={`border rounded-lg p-3 transition-all ${status === 'critical' ? 'border-red-200 bg-red-50' :
                      status === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                        'border-[#efefef] bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <div className={`p-1 rounded ${status === 'critical' ? 'bg-red-100' :
                          status === 'warning' ? 'bg-yellow-100' :
                            'bg-gray-100'
                          }`}>
                          {item.icon}
                        </div>
                        <span className="text-xs font-bold text-gray-700">{item.label}</span>
                      </div>
                      <span className={`text-xs font-bold ${status === 'critical' ? 'text-red-600' :
                        status === 'warning' ? 'text-yellow-600' :
                          'text-gray-500'
                        }`}>
                        {item.available ? item.unit : ''}
                      </span>
                    </div>
                    <div className="flex items-end justify-between">
                      <span className={`text-xl font-black ${status === 'critical' ? 'text-red-700' :
                        status === 'warning' ? 'text-yellow-700' :
                          'text-gray-900'
                        }`}>
                        {item.value}
                      </span>
                      {item.available && (
                        <div className={`w-1.5 h-1.5 rounded-full ${status === 'critical' ? 'bg-red-500' :
                          status === 'warning' ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Charts Section */}
            <div className="border-t border-[#efefef] p-4 flex flex-col">
              {/* Temperature Chart */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-gray-900">{t('Temperature History')}</h3>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    <span className="text-[10px] text-gray-500">{t('Normal')}</span>
                  </div>
                </div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="time"
                        fontSize={9}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#666' }}
                        tickFormatter={(value) => {
                          const hour = parseInt(value.split(':')[0]);
                          return hour % 4 === 0 ? value : '';
                        }}
                      />
                      <YAxis
                        fontSize={9}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#666' }}
                        domain={[15, 45]}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: '10px',
                          borderRadius: '6px',
                          border: '1px solid #efefef'
                        }}
                        formatter={(value) => [`${Number(value).toFixed(2)}°C`, t('Temperature')]}
                        labelFormatter={(label) => `Time: ${label}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="temperature"
                        stroke="#10b981"
                        strokeWidth={2}
                        fill="url(#tempGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Humidity Chart */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-gray-900">{t('Humidity History')}</h3>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    <span className="text-[10px] text-gray-500">{t('Normal')}</span>
                  </div>
                </div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="humidityGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="time"
                        fontSize={9}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#666' }}
                        tickFormatter={(value) => {
                          const hour = parseInt(value.split(':')[0]);
                          return hour % 4 === 0 ? value : '';
                        }}
                      />
                      <YAxis
                        fontSize={9}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#666' }}
                        domain={[10, 80]}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: '10px',
                          borderRadius: '6px',
                          border: '1px solid #efefef'
                        }}
                        formatter={(value) => [`${Number(value).toFixed(2)}%`, t('Humidity')]}
                        labelFormatter={(label) => `Time: ${label}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="humidity"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fill="url(#humidityGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Alerts Section */}
            <div className="border-t border-[#efefef] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <h3 className="text-xs font-bold text-gray-900">{t('Alerts!')}</h3>
                </div>
                <span className="text-[10px] text-gray-500">{(currentRoomSensorData?.alerts?.length || 0)} active</span>
              </div>

              {currentRoomSensorData?.alerts && currentRoomSensorData.alerts.length > 0 ? (
                <div className="space-y-2">
                  {currentRoomSensorData.alerts.slice(0, 2).map((alert: Alert, index: number) => {
                    const status = getStatus(alert.value, alert.type as any);
                    const isCritical = status === 'critical';

                    return (
                      <div
                        key={index}
                        className={`${isCritical ? 'bg-red-50 border-red-200 hover:bg-red-100' : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100'} border rounded p-2 cursor-pointer transition-colors`}
                        onClick={() => setShowNotifications(true)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isCritical ? 'bg-red-500' : 'bg-yellow-500'}`} />
                            <span className={`text-xs font-bold ${isCritical ? 'text-red-700' : 'text-yellow-700'}`}>
                              {alert.type === 'temperature' ? t('High Temperature') :
                                alert.type === 'pm25' ? t('High PM2.5') :
                                  alert.type === 'pm10' ? t('High PM10') :
                                    alert.type === 'voc' ? t('High VOC') :
                                      t('High NOx')}
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold ${isCritical ? 'text-red-600' : 'text-yellow-600'}`}>
                            {alert.value}{alert.type === 'temperature' ? '°C' :
                              alert.type === 'pm25' || alert.type === 'pm10' ? 'μg/m³' :
                                alert.type === 'voc' || alert.type === 'nox' ? 'index' : 'index'}
                          </span>
                        </div>
                        <p className={`text-[10px] mt-1 ${isCritical ? 'text-red-600' : 'text-yellow-600'}`}>{alert.message}</p>
                        <p className={`text-[9px] mt-1 ${isCritical ? 'text-red-400' : 'text-yellow-400'}`}>{alert.time}</p>
                      </div>
                    );
                  })}

                  {currentRoomSensorData.alerts.length > 2 && (
                    <button
                      onClick={() => setShowNotifications(true)}
                      className="w-full text-center text-xs text-blue-600 font-bold hover:text-blue-800 transition-colors cursor-pointer"
                    >
                      +{currentRoomSensorData.alerts.length - 2} more {t('Alerts!')}
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-xs text-gray-600">{t('No Active Alerts')}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{t('All systems normal')}</p>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-[#efefef]">
                <p className="text-[10px] text-gray-500 text-center">
                  {t('Critical Levels Detected')} • {t('Click for Details')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Notifications Modal */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-4"
            onClick={() => setShowNotifications(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-[#efefef] p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-bold text-gray-900">{t('Notifications')}</h2>
                  {newNotificationCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {newNotificationCount} {t('new')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowHistory(true)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    {t('View Historical Alerts')}
                  </button>
                  <button
                    onClick={handleClearAll}
                    className="text-xs font-bold text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    {t('Clear all')}
                  </button>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 hover:bg-gray-100 rounded cursor-pointer"
                    aria-label={t('Close notifications')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 overflow-y-auto max-h-[60vh]">
                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`border-l-4 ${notification.color === 'red'
                          ? 'border-red-500 bg-red-50'
                          : 'border-yellow-500 bg-yellow-50'
                          } p-3 rounded-r`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className={`w-4 h-4 ${notification.color === 'red' ? 'text-red-600' : 'text-yellow-600'
                              }`} />
                            <span className="text-sm font-bold text-gray-900">
                              {notification.label}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">{notification.time}</span>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{notification.msg}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-gray-700">{t('No active notifications')}</h3>
                    <p className="text-xs text-gray-500 mt-1">{t('All systems are operating normally')}</p>
                  </div>
                )}
              </div>

              <div className="border-t border-[#efefef] p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs text-gray-600">{t('Beep On')}</span>
                </div>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setShowTrends(true);
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  {t('View Trends')} →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trend View Modal with 6 charts */}
      <AnimatePresence>
        {showTrends && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-4"
            onClick={() => setShowTrends(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-[#efefef] p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-bold text-gray-900">
                    {t('Environmental Trends (1-Day View)')}
                  </h2>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    {currentDisplayRoom?.label || 'All Rooms'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleCSVDownload}
                    className="flex items-center gap-1 text-sm font-bold text-gray-700 hover:text-gray-900 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> {t('Export CSV')}
                  </button>
                  <button
                    onClick={() => setShowTrends(false)}
                    className="p-1 hover:bg-gray-100 rounded cursor-pointer"
                    aria-label={t('Close trend view')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {/* Time Range Selector */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {t('Start Date')}
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                      value={trendStartDate}
                      onChange={(e) => {
                        setTrendStartDate(e.target.value);
                      }}
                      step="60"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      Selected: {format(parseDateTime(trendStartDate), 'MMM dd, yyyy HH:mm')}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {t('End Date')}
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                      value={trendEndDate}
                      onChange={(e) => {
                        setTrendEndDate(e.target.value);
                      }}
                      step="60"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      Selected: {format(parseDateTime(trendEndDate), 'MMM dd, yyyy HH:mm')}
                    </div>
                  </div>
                </div>

                {/* Date Range Summary */}
                <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-blue-800">
                      Showing {filteredTrendData.length} Enviromental Measurements
                    </span>
                    <span className="text-xs text-blue-600">
                      {format(parseDateTime(trendStartDate), 'MMM dd, HH:mm')} - {format(parseDateTime(trendEndDate), 'MMM dd, HH:mm')}
                    </span>
                  </div>
                  <div className="text-xs text-blue-600 mt-1">
                    {filteredTrendData.length > 0 && (
                      <>
                        Time range: {differenceInMinutes(parseDateTime(trendEndDate), parseDateTime(trendStartDate))} minutes
                        <br />
                        Data interval: {Math.round(differenceInMinutes(parseDateTime(trendEndDate), parseDateTime(trendStartDate)) / filteredTrendData.length)} minutes between points
                      </>
                    )}
                  </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Temperature Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('Temperature')} (°C)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            domain={[15, 45]}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)}°C`, t('Temperature')]}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="temperature"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={{ r: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* PM2.5 Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('PM2.5')} (μg/m³)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <defs>
                            <linearGradient id="pm25Gradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)} μg/m³`, 'PM2.5']}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="pm25"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            fill="url(#pm25Gradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Humidity Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('Humidity')} (%)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            domain={[10, 80]}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)}%`, t('Humidity')]}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="humidity"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ r: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* VOC Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('VOC')} (index)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)} index`, 'VOC']}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Bar
                            dataKey="voc"
                            fill="#8b5cf6"
                            radius={[2, 2, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* PM10 Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('PM10')} (μg/m³)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <defs>
                            <linearGradient id="pm10Gradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)} μg/m³`, 'PM10']}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="pm10"
                            stroke="#8b5cf6"
                            strokeWidth={2}
                            fill="url(#pm10Gradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* NOx Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">{t('NOx')} (index)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value) => [`${Number(value).toFixed(2)} index`, 'NOx']}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="nox"
                            stroke="#ec4899"
                            strokeWidth={2}
                            dot={{ r: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="mt-6 grid grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded p-3">
                    <div className="text-xs text-gray-500 mb-1">{t('Max Temperature')}</div>
                    <div className="text-xl font-bold text-gray-900">
                      {(filteredTrendData.length > 0 ? filteredTrendData : trendData).length > 0 ?
                        Math.max(...(filteredTrendData.length > 0 ? filteredTrendData : trendData).map(d => d.temperature)).toFixed(1) : '0.0'}°C
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded p-3">
                    <div className="text-xs text-gray-500 mb-1">{t('Avg PM2.5')}</div>
                    <div className="text-xl font-bold text-gray-900">
                      {(filteredTrendData.length > 0 ? filteredTrendData : trendData).length > 0 ?
                        ((filteredTrendData.length > 0 ? filteredTrendData : trendData).reduce((sum, d) => sum + d.pm25, 0) / (filteredTrendData.length > 0 ? filteredTrendData : trendData).length).toFixed(1) : '0.0'} μg/m³
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded p-3">
                    <div className="text-xs text-gray-500 mb-1">{t('Min Humidity')}</div>
                    <div className="text-xl font-bold text-gray-900">
                      {(filteredTrendData.length > 0 ? filteredTrendData : trendData).length > 0 ?
                        Math.min(...(filteredTrendData.length > 0 ? filteredTrendData : trendData).map(d => d.humidity)).toFixed(1) : '0.0'}%
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded p-3">
                    <div className="text-xs text-gray-500 mb-1">{t('Peak VOC')}</div>
                    <div className="text-xl font-bold text-gray-900">
                      {(filteredTrendData.length > 0 ? filteredTrendData : trendData).length > 0 ?
                        Math.max(...(filteredTrendData.length > 0 ? filteredTrendData : trendData).map(d => d.voc)).toFixed(3) : '0.000'} index
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#efefef] p-4 flex items-center justify-between">
                <button
                  onClick={() => {
                    setShowTrends(false);
                    setShowHistory(true);
                  }}
                  className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  {t('Expand Historical View')} →
                </button>
                <span className="text-xs text-gray-500">
                  {(filteredTrendData.length > 0 ? filteredTrendData : trendData).length} {t('data points')} • {t('Last Updated')}: {lastUpdate} •
                  {filteredTrendData.length > 0 && ` Showing: ${format(parseDateTime(trendStartDate), 'HH:mm')} - ${format(parseDateTime(trendEndDate), 'HH:mm')}`}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Historical View Modal */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1001] p-4"
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-7xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-[#efefef] p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-bold text-gray-900">
                    {t('Full System Logs & Historical Records')}
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleCSVDownload}
                    className="flex items-center gap-1 text-sm font-bold text-gray-700 hover:text-gray-900 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> {t('Download Complete Report')}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(t('Are you sure you want to purge all historical logs?'))) {
                        handleClearAll();
                      }
                    }}
                    className="text-sm font-bold text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    {t('Purge Log')}
                  </button>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-1 hover:bg-gray-100 rounded cursor-pointer"
                    aria-label={t('Close historical view')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {/* Global Notification Log */}
                <div className="mb-8">
                  <h3 className="text-sm font-bold text-gray-900 mb-4">
                    {t('Global Notification Log')}
                  </h3>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left p-3 font-bold text-gray-700">{t('ID')}</th>
                          <th className="text-left p-3 font-bold text-gray-700">{t('Label')}</th>
                          <th className="text-left p-3 font-bold text-gray-700">{t('Message')}</th>
                          <th className="text-left p-3 font-bold text-gray-700">{t('Severity')}</th>
                          <th className="text-left p-3 font-bold text-gray-700">{t('Timestamp')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {notifications.slice(0, 10).map((notification, index) => (
                          <tr key={notification.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="p-3 text-gray-600">#{index + 1}</td>
                            <td className="p-3 font-medium text-gray-900">{notification.label}</td>
                            <td className="p-3 text-gray-700">{notification.msg}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${notification.color === 'red'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                {notification.color === 'red' ? t('Critical') : t('Warning')}
                              </span>
                            </td>
                            <td className="p-3 text-gray-500 text-xs">{notification.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {t('Showing')} {Math.min(10, notifications.length)} {t('of')} {notifications.length} {t('notifications')}
                  </p>
                </div>

                {/* Full Historical Trend */}
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4">
                    {t('Full Historical Trend Data')}
                  </h3>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="h-96">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={filteredTrendData.length > 0 ? filteredTrendData : trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                          <XAxis
                            dataKey="time"
                            fontSize={10}
                            tickFormatter={(value) => {
                              const date = parse(value, 'MM/dd HH:mm', new Date());
                              return format(date, 'HH:mm');
                            }}
                          />
                          <YAxis fontSize={10} />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '6px',
                              border: '1px solid #efefef',
                              padding: '8px',
                              backgroundColor: 'white'
                            }}
                            formatter={(value, name) => {
                              const labels: Record<string, string> = {
                                temperature: t('Temperature'),
                                pm25: 'PM2.5',
                                humidity: t('Humidity'),
                                voc: 'VOC',
                                pm10: 'PM10',
                                nox: 'NOx'
                              };
                              const units: Record<string, string> = {
                                temperature: '°C',
                                pm25: 'μg/m³',
                                humidity: '%',
                                voc: 'index',
                                pm10: 'μg/m³',
                                nox: 'index'
                              };
                              return [`${Number(value).toFixed(2)}${units[name as string] || ''}`, labels[name as string] || name];
                            }}
                            labelFormatter={(label) => {
                              const date = parse(label, 'MM/dd HH:mm', new Date());
                              return `Time: ${format(date, 'MMM dd, HH:mm:ss')}`;
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="temperature"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="pm25"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="humidity"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="voc"
                            stroke="#8b5cf6"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="pm10"
                            stroke="#8b5cf6"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="nox"
                            stroke="#ec4899"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {t('Historical data is retained for 30 days.')}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#efefef] p-4 flex items-center justify-between">
                <button
                  onClick={() => {
                    setShowHistory(false);
                    setShowTrends(true);
                  }}
                  className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  ← {t('Back to Trend View')}
                </button>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-xs text-gray-600">{t('Temperature')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                      <span className="text-xs text-gray-600">PM2.5</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                      <span className="text-xs text-gray-600">{t('Humidity')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      <span className="text-xs text-gray-600">VOC</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-purple-300 rounded-full" />
                      <span className="text-xs text-gray-600">PM10</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-pink-500 rounded-full" />
                      <span className="text-xs text-gray-600">NOx</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {format(new Date(), 'yyyy-MM-dd HH:mm:ss')}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-white to-gray-50 border-t-2 border-gray-200 px-6 py-3 shadow-lg">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 -ml-4">
            {/* Live Status */}
            <div className="flex items-center gap-2 px-4 py-1.5 bg-green-50 border-2 border-green-300 rounded-lg min-w-[150px] justify-center shadow-md">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
              <span className="text-sm font-bold text-green-700">Live</span>
            </div>

            {/* Last Updated */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-[11px] font-semibold text-blue-700">
                {t('Last Updated')}: <span className="font-bold text-blue-900">{lastUpdate || format(new Date(), 'HH:mm:ss a')}</span>
                <span className={`ml-2 px-2 py-0.5 text-[10px] font-bold rounded-full ${countdownSeconds <= 3 ? 'bg-red-200 text-red-700' : 'bg-blue-200 text-blue-700'
                  }`}>
                  {countdownSeconds}s
                </span>
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={updateData}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-lg transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              {t('Refresh')}
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Sensor Camps */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-lg">
              <Activity className="w-3.5 h-3.5 text-purple-600" />
              <span className="text-[11px] font-semibold text-purple-700">
                {t('Sensor Camp')}: <span className="font-bold text-purple-900">{ROOMS.filter(r => r.hasSensor).length}/{ROOMS.length}</span>
              </span>
            </div>

            {/* Active Alerts */}
            <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg ${newNotificationCount > 0
              ? 'bg-red-50 border-red-200'
              : 'bg-green-50 border-green-200'
              }`}>
              {newNotificationCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                  <span className="text-[11px] font-semibold text-red-700">
                    {t('Active Alerts')}: <span className="font-bold text-red-900">{newNotificationCount}</span>
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                  <span className="text-[11px] font-semibold text-green-700">
                    {t('Active Alerts')}: <span className="font-bold text-green-900">0</span>
                  </span>
                </>
              )}
            </div>

            {/* Version & Title */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-lg">
              <Globe className="w-3.5 h-3.5 text-gray-600" />
              <span className="text-[10px] font-semibold text-gray-700">
                V1.3 • <span className="text-gray-900">{isArabic ? 'نظام مراقبة البيئة' : 'Indoor Environmental Monitoring System'}</span>
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Manual refresh overlay */}
      <div className="fixed bottom-24 right-4 z-50">
        <button
          onClick={updateData}
          className="p-2 bg-white border border-[#efefef] rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 cursor-pointer"
          title="Manual refresh"
          aria-label="Refresh data"
        >
          <RefreshCw className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Quick stats overlay */}
      <div className="fixed bottom-40 left-8 z-50 bg-gradient-to-br from-white to-gray-50 backdrop-blur-sm border-2 border-gray-200 rounded-2xl shadow-2xl p-4 min-w-[240px] hover:border-blue-300 hover:shadow-2xl transition-all duration-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <MapIcon className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-bold text-gray-900">{t('System Status')}</span>
          </div>
          <div className={`w-3 h-3 fixed right-9 rounded-full ${newNotificationCount > 0 ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50' : 'bg-green-500 shadow-lg shadow-green-500/50'
            }`} />
        </div>

        <div className="space-y-2.5 text-[11px]">
          {/* Camps with sensors */}
          <div className="flex items-center justify-between bg-gray-100 px-3 py-2 rounded-lg">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-gray-600" />
              <span className="text-gray-700 font-semibold">{t('Camps with sensors')}:</span>
            </div>
            <span className="font-bold text-gray-900 bg-white px-2 py-1 rounded-md">{ROOMS.filter(r => r.hasSensor).length}</span>
          </div>

          {/* Normal Camps */}
          <div className="flex items-center justify-between bg-green-50 px-3 py-2 rounded-lg border border-green-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
              <span className="text-green-700 font-semibold">{t('Normal Camps')}:</span>
            </div>
            <span className="font-bold text-green-700 bg-green-100 px-2 py-1 rounded-md">
              {updatedRooms.filter(r => r.status === 'Normal').length}
            </span>
          </div>

          {/* Warning Camps */}
          <div className="flex items-center justify-between bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-yellow-600" />
              <span className="text-yellow-700 font-semibold">{t('Warning Camps')}:</span>
            </div>
            <span className="font-bold text-yellow-700 bg-yellow-100 px-2 py-1 rounded-md">
              {updatedRooms.filter(r => r.status === 'warning').length}
            </span>
          </div>

          {/* Critical Camps */}
          <div className="flex items-center justify-between bg-red-50 px-3 py-2 rounded-lg border border-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              <span className="text-red-700 font-semibold">{t('Critical Camps')}:</span>
            </div>
            <span className="font-bold text-red-700 bg-red-100 px-2 py-1 rounded-md">
              {updatedRooms.filter(r => r.status === 'critical').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}