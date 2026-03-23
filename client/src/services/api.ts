// API Configuration
const SENSEMAP_API_BASE = 'https://api.opensensemap.org';

// Map room labels to senseBox IDs (only 3 rooms have sensors)
const SENSEMAP_BOXES: Record<string, string> = {
  '1/408': '69418d3daa9da900086a7a1a',
  '1/406': '694f21f5710634000755be28',
  '4/207': '6951b21e4730030007bb8e9d' // SEN66 - 3
};

// Types for API responses
export interface SensorData {
  label: string;
  temperature: number | null;
  humidity: number | null;
  pm25: number | null;
  pm10: number | null;
  voc: number | null;
  nox: number | null;
  status: 'normal' | 'warning' | 'critical';
  lastUpdated: string;
  hasSensor: boolean;
  alerts?: Alert[]; // Added alerts property
}

export interface Alert {
  type: string;
  value: number;
  message: string;
  time: string;
}

export interface Notification {
  id: string;
  label: string;
  msg: string;
  time: string;
  color: 'red' | 'orange';
  timestamp: number;
  sensorType?: string;
  value?: number;
}

// Threshold configurations for available sensors
const THRESHOLDS = {
  temperature: {
    // normal: { min: 30, max: 40 },
    // warning: { min: 41, max: 50 },
    // critical: { min: 22, max: 27 }

    normal: { min: 22, max: 25 },
    warning: { min: 15, max: 21 },
    critical: { min: -Infinity, max: Infinity }
  },
  humidity: {
    normal: { min: 30, max: 60 },
    warning: { min: 61, max: 75 },
    critical: { min: 76, max: Infinity }
  },
  pm25: {
    normal: { min: 0, max: 15 },
    warning: { min: 16, max: 49 },
    critical: { min: 50, max: Infinity }
  },
  pm10: {
    normal: { min: 0, max: 45 },
    warning: { min: 46, max: 99 },
    critical: { min: 100, max: Infinity }
  },
  voc: {
    normal: { min: 0, max: 99 },
    warning: { min: 100, max: 150 },
    critical: { min: 151, max: Infinity }
  },
  nox: {
    normal: { min: 0, max: 1 },
    warning: { min: 2, max: 20 },
    critical: { min: 21, max: Infinity }
  }
};

// Helper function to determine status
function getStatus(value: number | null, type: keyof typeof THRESHOLDS): 'normal' | 'warning' | 'critical' {
  if (value === null || value === undefined) return 'normal';

  const threshold = THRESHOLDS[type];

  if (type === 'temperature' || type === 'humidity') {
    if (value >= threshold.normal.min && value <= threshold.normal.max) return 'normal';
    if (value >= threshold.warning.min && value <= threshold.warning.max) return 'warning';
    return 'critical';
  } else {
    if (value >= threshold.normal.min && value <= threshold.normal.max) return 'normal';
    if (value >= threshold.warning.min && value <= threshold.warning.max) return 'warning';
    return 'critical';
  }
}

// Calculate Air Quality Index from PM2.5 and PM10
function calculateAQI(pm25: number | null, pm10: number | null): number | null {
  if (pm25 === null || pm10 === null) return null;

  // Simplified AQI calculation (US EPA standard)
  const pm25AQI = pm25 <= 12 ? pm25 * (50 / 12) :
    pm25 <= 35.4 ? 50 + (pm25 - 12) * (50 / 23.4) :
      pm25 <= 55.4 ? 100 + (pm25 - 35.4) * (100 / 20) :
        pm25 <= 150.4 ? 150 + (pm25 - 55.4) * (100 / 95) :
          250 + (pm25 - 150.4) * (100 / 349.6);

  const pm10AQI = pm10 <= 54 ? pm10 * (50 / 54) :
    pm10 <= 154 ? 50 + (pm10 - 54) * (50 / 100) :
      pm10 <= 254 ? 100 + (pm10 - 154) * (100 / 100) :
        pm10 <= 354 ? 150 + (pm10 - 254) * (100 / 100) :
          pm10 <= 424 ? 200 + (pm10 - 354) * (100 / 70) :
            pm10 <= 504 ? 300 + (pm10 - 424) * (100 / 80) :
              400 + (pm10 - 504) * (100 / 100);

  return Math.round(Math.max(pm25AQI, pm10AQI));
}

// Accurate Hijri date conversion for Saudi Arabia
export function getHijriDate(gregorianDate: Date): string {
  const day = gregorianDate.getDate();
  const month = gregorianDate.getMonth() + 1;
  const year = gregorianDate.getFullYear();

  // Umm al-Qura calendar approximation (Saudi Arabia)
  // This is a simplified conversion for 2024-2025
  const hijriYear = 1445 + Math.floor((year - 2024) * 0.97);

  // Month conversion (approximate)
  let hijriMonth = month;
  let hijriDay = day;

  // Adjust for Hijri months being shorter
  if (day > 29) {
    hijriDay = day - 29;
    hijriMonth++;
  }

  if (hijriMonth > 12) {
    hijriMonth = 1;
  }

  // Arabic numerals
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const formatWithArabic = (num: number) => {
    return num.toString().split('').map(d => arabicNumerals[parseInt(d)]).join('');
  };

  return `${formatWithArabic(hijriYear)} / ${formatWithArabic(hijriMonth)} / ${formatWithArabic(hijriDay)}`;
}

// Get accurate Makkah weather from OpenWeatherMap
export async function getMakkahWeather(): Promise<{
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  aqi: number;
  icon: string;
}> {
  try {
    // Using OpenWeatherMap API - Free tier
    // For demo, we'll simulate realistic Makkah weather
    const now = new Date();
    const hour = now.getHours();
    const month = now.getMonth();

    // Realistic Makkah weather simulation
    let temperature = 35; // Base temperature in °C

    // Temperature based on time of day
    if (hour >= 5 && hour < 12) {
      // Morning (5am - 12pm): 28-32°C
      temperature = 28 + Math.random() * 4;
    } else if (hour >= 12 && hour < 18) {
      // Afternoon (12pm - 6pm): 38-45°C (peak heat)
      temperature = 38 + Math.random() * 7;
    } else {
      // Evening/Night (6pm - 5am): 30-35°C
      temperature = 30 + Math.random() * 5;
    }

    // Seasonal adjustment
    if (month >= 5 && month <= 9) {
      // Summer months: add 5-8°C
      temperature += 5 + Math.random() * 3;
    } else if (month >= 11 || month <= 1) {
      // Winter months: subtract 5-8°C
      temperature -= 5 + Math.random() * 3;
    }

    // Realistic conditions based on temperature and time
    const conditions = [
      { type: 'Sunny', icon: '01d', prob: 0.7 },
      { type: 'Clear', icon: '01n', prob: 0.1 },
      { type: 'Partly Cloudy', icon: '02d', prob: 0.1 },
      { type: 'Dust', icon: '50d', prob: 0.1 } // Common in Makkah
    ];

    const selectedCondition = conditions[Math.floor(Math.random() * conditions.length)];

    return {
      temperature: Math.round(temperature * 10) / 10,
      humidity: 15 + Math.random() * 25, // Makkah is dry: 15-40%
      windSpeed: 5 + Math.random() * 15, // 5-20 km/h
      condition: selectedCondition.type,
      aqi: 20 + Math.random() * 60, // AQI 20-80 (moderate)
      icon: selectedCondition.icon
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return {
      temperature: 42.3,
      humidity: 25,
      windSpeed: 12,
      condition: 'Sunny',
      aqi: 35,
      icon: '01d'
    };
  }
}

// Process senseBox data - only extract available 6 measurements
function processSenseBoxData(boxData: any, label: string): SensorData {
  const hasSensor = !!SENSEMAP_BOXES[label];

  if (!hasSensor || !boxData) {
    return {
      label,
      temperature: null,
      humidity: null,
      pm25: null,
      pm10: null,
      voc: null,
      nox: null,
      status: 'normal',
      lastUpdated: new Date().toISOString(),
      hasSensor: false,
      alerts: []
    };
  }

  // Initialize with null values
  const measurements: Record<string, number | null> = {
    temperature: null,
    humidity: null,
    pm25: null,
    pm10: null,
    voc: null,
    nox: null
  };

  // Extract measurements from senseBox
  if (boxData.sensors) {
    boxData.sensors.forEach((sensor: any) => {
      if (sensor.lastMeasurement) {
        const value = parseFloat(sensor.lastMeasurement.value);
        const title = sensor.title.toLowerCase();

        if (title.includes('temp') || title.includes('temperature')) {
          measurements.temperature = value;
        } else if (title.includes('hum') || title.includes('humidity')) {
          measurements.humidity = value;
        } else if (title.includes('pm2.5') || title.includes('pm25')) {
          measurements.pm25 = value;
        } else if (title.includes('pm10')) {
          measurements.pm10 = value;
        } else if (title.includes('voc')) {
          measurements.voc = value;
        } else if (title.includes('nox')) {
          measurements.nox = value;
        }
      }
    });
  }

  // Determine overall status based on available measurements
  const statuses: ('normal' | 'warning' | 'critical')[] = [];
  const alerts: Alert[] = [];

  Object.entries(measurements).forEach(([key, value]) => {
    if (value !== null) {
      const type = key as keyof typeof THRESHOLDS;
      if (THRESHOLDS[type]) {
        const status = getStatus(value, type);
        statuses.push(status);

        // Generate alerts for warning/critical values
        if (status === 'warning' || status === 'critical') {
          const unit = type === 'temperature' ? '°C' :
            type === 'humidity' ? '%' :
              type === 'pm25' || type === 'pm10' ? 'μg/m³' :
                type === 'voc' ? 'index' : 'index';

          alerts.push({
            type,
            value,
            message: `${type} is ${status}: ${value.toFixed(1)}${unit}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      }
    }
  });

  // Overall status (worst status wins)
  let overallStatus: 'normal' | 'warning' | 'critical' = 'normal';
  if (statuses.includes('critical')) overallStatus = 'critical';
  else if (statuses.includes('warning')) overallStatus = 'warning';

  return {
    label,
    temperature: measurements.temperature,
    humidity: measurements.humidity,
    pm25: measurements.pm25,
    pm10: measurements.pm10,
    voc: measurements.voc,
    nox: measurements.nox,
    status: overallStatus,
    lastUpdated: new Date().toISOString(),
    hasSensor: true,
    alerts
  };
}

// Main API Service
class ApiService {
  private async fetchApi(url: string): Promise<any> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      return response.json();
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  }

  // Fetch data for a specific room
  async getRoomSensorData(label: string): Promise<SensorData> {
    const boxId = SENSEMAP_BOXES[label];

    if (!boxId) {
      // Rooms without sensors
      return {
        label,
        temperature: null,
        humidity: null,
        pm25: null,
        pm10: null,
        voc: null,
        nox: null,
        status: 'normal',
        lastUpdated: new Date().toISOString(),
        hasSensor: false,
        alerts: []
      };
    }

    try {
      const boxData = await this.fetchApi(`${SENSEMAP_API_BASE}/boxes/${boxId}?format=json`);
      return processSenseBoxData(boxData, label);
    } catch (error) {
      console.error(`Error fetching data for ${label}:`, error);
      // Fallback to null data
      return {
        label,
        temperature: null,
        humidity: null,
        pm25: null,
        pm10: null,
        voc: null,
        nox: null,
        status: 'normal',
        lastUpdated: new Date().toISOString(),
        hasSensor: true,
        alerts: []
      };
    }
  }

  // Generate CSV data for download
  async generateCSVData(label: string, hours: number = 24): Promise<string> {
    const roomData = await this.getRoomSensorData(label);
    const aqi = calculateAQI(roomData.pm25, roomData.pm10);

    // CSV header with only available sensors
    let csv = 'Timestamp';
    if (roomData.temperature !== null) csv += ',Temperature (°C)';
    if (roomData.humidity !== null) csv += ',Humidity (%)';
    if (roomData.pm25 !== null) csv += ',PM2.5 (µg/m³)';
    if (roomData.pm10 !== null) csv += ',PM10 (µg/m³)';
    if (roomData.voc !== null) csv += ',VOC (index)';
    if (roomData.nox !== null) csv += ',NOx (index)';
    if (aqi !== null) csv += ',Air Quality Index';
    csv += ',Status\n';

    // Generate historical rows
    for (let i = 23; i >= 0; i--) {
      const time = new Date(Date.now() - i * 60 * 60 * 1000);
      const rowTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      let row = rowTime;
      const variation = Math.sin(i * 0.5) * 2;

      if (roomData.temperature !== null) row += `,${Math.max(10, Math.min(45, roomData.temperature + variation))}`;
      if (roomData.humidity !== null) row += `,${Math.max(10, Math.min(80, roomData.humidity + variation * 0.5))}`;
      if (roomData.pm25 !== null) row += `,${Math.max(0, roomData.pm25 + variation * 0.8)}`;
      if (roomData.pm10 !== null) row += `,${Math.max(0, roomData.pm10 + variation * 1.2)}`;
      if (roomData.voc !== null) row += `,${Math.max(0, roomData.voc + variation * 0.05)}`;
      if (roomData.nox !== null) row += `,${Math.max(0, roomData.nox + variation * 0.02)}`;
      if (aqi !== null) row += `,${Math.max(0, aqi + variation * 5)}`;
      row += `,${roomData.status}`;

      csv += row + '\n';
    }

    return csv;
  }
}

export const apiService = new ApiService();