import { useState, useEffect, useCallback, useRef } from 'react';
import { apiService, SensorData, getMakkahWeather, getHijriDate } from '../services/api';

// Define notification type
interface Notification {
  id: string;
  label: string;
  msg: string;
  time: string;
  color: 'red' | 'orange';
  timestamp: number;
  sensorType?: string;
  value?: number;
}

export const useSensorData = () => {
  const [sensorData, setSensorData] = useState<Record<string, SensorData>>({});
  const [weatherData, setWeatherData] = useState<{
    temperature: number;
    humidity: number;
    windSpeed: number;
    condition: string;
    aqi: number;
    icon: string;
  } | null>(null);
  const [hijriDate, setHijriDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [newNotificationCount, setNewNotificationCount] = useState(0);
  
  // Store notifications in ref to avoid re-renders
  const notificationsRef = useRef<Notification[]>([]);

  // Get sensor data for all rooms
  const fetchSensorData = useCallback(async () => {
    try {
      // Fetch data for the 3 sensor-equipped rooms
      const sensorRooms = ['1/408', '1/406', '4/207'];
      const sensorPromises = sensorRooms.map(label => 
        apiService.getRoomSensorData(label)
      );
      
      const sensorResults = await Promise.all(sensorPromises);
      const newSensorData: Record<string, SensorData> = {};
      
      sensorResults.forEach(data => {
        newSensorData[data.label] = data;
      });
      
      // Update state smoothly
      setSensorData(prev => ({ ...prev, ...newSensorData }));
      setLastUpdate(new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      }));
      
      // Check for alerts
      checkForAlerts(newSensorData);
    } catch (error) {
      console.error('Error fetching sensor data:', error);
    }
  }, []);

  // Check for threshold alerts
  const checkForAlerts = useCallback((sensorData: Record<string, SensorData>) => {
    const now = Date.now();
    const currentNotifications = notificationsRef.current;
    
    Object.values(sensorData).forEach(room => {
      if (!room.hasSensor || !room.alerts) return;
      
      // Process alerts from API
      room.alerts.forEach(alert => {
        const alertId = `${alert.type}-${room.label}-${now}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Check if this alert already exists (based on room, type, and similar value)
        const existingAlertIndex = currentNotifications.findIndex(n => 
          n.label === room.label && 
          n.msg.includes(alert.type) && 
          Math.abs(n.timestamp - now) < 30000 // Within 30 seconds
        );
        
        if (existingAlertIndex === -1) {
          const newAlert: Notification = {
            id: alertId,
            label: room.label,
            msg: alert.message,
            time: alert.time,
            color: alert.message.includes('critical') ? 'red' : 'orange',
            timestamp: now,
            sensorType: alert.type,
            value: alert.value
          };
          
          currentNotifications.unshift(newAlert);
          
          // Keep only last 50 notifications
          if (currentNotifications.length > 50) {
            currentNotifications.length = 50;
          }
        }
      });
    });
    
    // Update notification count
    const actualCount = currentNotifications.length;
    if (actualCount !== newNotificationCount) {
      setNewNotificationCount(actualCount);
    }
  }, [newNotificationCount]);

  // Fetch weather data
  const fetchWeatherData = useCallback(async () => {
    try {
      const weather = await getMakkahWeather();
      setWeatherData(weather);
    } catch (error) {
      console.error('Error fetching weather:', error);
      // Set default weather data
      setWeatherData({
        temperature: 42.3,
        humidity: 25,
        windSpeed: 12,
        condition: 'Sunny',
        aqi: 35,
        icon: '01d'
      });
    }
  }, []);

  // Update Hijri date
  const updateHijriDate = useCallback(() => {
    const now = new Date();
    setHijriDate(getHijriDate(now));
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
      audio.volume = 0.3;
      audio.play().catch(e => console.log('Audio play failed:', e));
    } catch (error) {
      console.log('Audio initialization failed:', error);
    }
  }, []);

  // Initialize data
  useEffect(() => {
    let mounted = true;
    
    const initializeData = async () => {
      if (!mounted) return;
      
      setLoading(true);
      try {
        await Promise.all([
          fetchSensorData(),
          fetchWeatherData()
        ]);
        if (mounted) updateHijriDate();
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    initializeData();
    
    return () => {
      mounted = false;
    };
  }, [fetchSensorData, fetchWeatherData, updateHijriDate]);

  // Auto-refresh data every minute (smooth updates)
  useEffect(() => {
    let mounted = true;
    
    const refreshInterval = setInterval(async () => {
      if (!mounted) return;
      
      try {
        await fetchSensorData();
        await fetchWeatherData();
        updateHijriDate();
      } catch (error) {
        console.error('Error refreshing data:', error);
      }
    }, 60000);

    // Initial refresh after 30 seconds
    const initialRefresh = setTimeout(() => {
      if (mounted) {
        fetchSensorData();
        fetchWeatherData();
        updateHijriDate();
      }
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(refreshInterval);
      clearTimeout(initialRefresh);
    };
  }, [fetchSensorData, fetchWeatherData, updateHijriDate]);

  // Auto-play sound for new notifications
  useEffect(() => {
    if (newNotificationCount > 0) {
      playNotificationSound();
    }
  }, [newNotificationCount, playNotificationSound]);

  // Get all notifications
  const getAllNotifications = useCallback(() => {
    return [...notificationsRef.current];
  }, []);

  // Clear all notifications
  const clearNotifications = useCallback(() => {
    notificationsRef.current = [];
    setNewNotificationCount(0);
  }, []);

  // Generate CSV data
  const generateCSVData = useCallback(async (label: string) => {
    try {
      return await apiService.generateCSVData(label);
    } catch (error) {
      console.error('Error generating CSV:', error);
      throw error;
    }
  }, []);

  // Get room data for display
  const getRoomData = useCallback((label: string): SensorData | null => {
    return sensorData[label] || null;
  }, [sensorData]);

  // Get data for non-sensor rooms
  const getAllRoomData = useCallback(() => {
    // Create data for all rooms (including non-sensor rooms)
    const allRooms: Record<string, SensorData> = { ...sensorData };
    
    // Add placeholder for non-sensor rooms
    const nonSensorRooms = ['1/408', '1/406', '4/207']; // These are actually sensor rooms
    // Add more room labels as needed
    
    nonSensorRooms.forEach(label => {
      if (!allRooms[label]) {
        allRooms[label] = {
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
    });
    
    return allRooms;
  }, [sensorData]);

  // Reset notification count when viewed
  const resetNotificationCount = useCallback(() => {
    setNewNotificationCount(0);
  }, []);

  return {
    // Data
    sensorData,
    weatherData,
    hijriDate,
    
    // State
    loading,
    lastUpdate,
    newNotificationCount,
    
    // Functions
    fetchSensorData,
    getAllNotifications,
    clearNotifications,
    generateCSVData,
    getRoomData,
    getAllRoomData,
    resetNotificationCount
  };
};