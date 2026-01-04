# Makkah Environmental Monitoring Dashboard

A high-fidelity environmental monitoring system for Makkah, featuring interactive spatial mapping, real-time sensor visualization, and manual testing capabilities for API integration.

## Key Features & Components

### 1. Spatial Monitoring
- **Interactive Leaflet Map**: Organic-shaped polygons representing specific areas/rooms.
- **Search & Filter**: Dropdown search with auto-zoom functionality to specific camp areas.
- **Color-Coded Status**: Polygons change color (Green, Yellow, Red) based on environmental thresholds.

### 2. Environmental Sensors
Monitors 6 core metrics with real-time visualization:
- **Temperature (°C)**
- **Humidity (%)**
- **CO2 (ppm)**
- **Oxygen Level**
- **Air Quality (AQI)**
- **PM2.5 (μg/m³)**

### 3. Notification & Alert System
- **Real-time Notifications**: Pop-up alerts with actual timestamps (e.g., 14:30:15) of occurrence.
- **Audible Alerts**: Beep sound notification on every new system alert.
- **Notification Center**: Counter badge and historical log of all system warnings.

### 4. Data Visualization & Analytics
- **Trend Analysis**: 24-hour historical view with interactive charts (Line/Bar).
- **Dual Axes**: Charts feature proper X (Time) and Y (Value) axes for data accuracy.
- **CSV Export**: Ability to download system data for external reporting.

### 5. Specialized Demo Tools
- **API Testing Panel**: Manual value override inputs to demonstrate UI responsiveness to data changes.
- **Auto-Rotation**: Optional mode to cycle through all room data automatically every 60 seconds.
- **Dual Calendars**: Integrated Gregorian and Hijri date displays.

---

## Technical Summary of Recent Changes

### Actual Time Integration
- **Precise Alert Timestamps**: Switched from relative time (e.g., "5m ago") to actual system timestamps (e.g., 10:45:22 AM) in both the Notification and Alert panels. This ensures users can correlate alerts with external events precisely.

### UI/UX Refinement
- **Zero-Blink Updates**: Optimized React state management to prevent page flashing during data refreshes.
- **Sidebar Architecture**: Implemented independent scrolling for the data panel while maintaining map visibility.
- **Header Optimization**: Tightened spacing for better visibility on standard monitoring screens.

### Data Precision
- **Chart Accuracy**: Added grid lines and axes to all 6 historical charts.
- **Map Synchronization**: Improved the connection between the search dropdown and map bounds for smoother navigation.

### System Stability
- **Z-Index Management**: Corrected layering issues between the map, dropdowns, and modals.
- **Auto-Rotation Logic**: Implemented smart rotation that pauses when a user manually selects a room.

---

## API Integration Guide

This dashboard is designed to be easily connected to a backend. The manual input panel in the sidebar uses the `manualValues` state object. To integrate with a real API:

1. Replace the `useEffect` data generator with a `fetch` or `axios` call.
2. Map your API response fields to the corresponding sensor keys.
3. Update the `notifications` array when API responses exceed threshold limits.
