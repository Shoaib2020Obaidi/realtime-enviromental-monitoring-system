# Environmental Monitoring Dashboard - Makkah

This project is a rapid prototype of an environmental monitoring system for Makkah, built with React, Leaflet, and Tailwind CSS.

## File Structure & Purpose

### Frontend (`client/src/`)

- **`pages/Home.tsx`**: The main dashboard file.
  - Contains the entire UI logic including the interactive Leaflet map, header, side panels, and modals.
  - Includes `manualValues` state for testing API integration.
  - Implements Feature 1-14 as per design requirements.
- **`App.tsx`**: Main application entry point and routing configuration using `wouter`.
- **`main.tsx`**: Application bootstrap file.

### Backend (`server/`)
*Note: This is a mockup mode project. Backend files are placeholders for future integration.*

- **`index.ts`**: Express server setup (mocked).
- **`routes.ts`**: API endpoint definitions (mocked).

## API Integration Guide

To connect this dashboard to a real backend API:

1. **Sensor Data**: Replace the `manualValues` state in `Home.tsx` with a `useEffect` hook that fetches from your backend endpoint.
2. **Map Polygons**: The `ROOMS` constant currently holds hardcoded coordinates. Replace this with data fetched from a GIS service or your database.
3. **Real-time Updates**: Integrate WebSockets (available in the project as `ws`) to push live sensor updates to the frontend instead of the current manual testing inputs.
4. **Historical Trends**: Update the `MOCK_CHART_DATA` with actual historical data fetched from your time-series database.

## Features Implemented

1. **Interactive Map**: Leaflet-based geofenced polygons with color-coded status (Normal/Warning/Critical).
2. **Live Monitoring**: Temperature, Humidity, CO2, Oxygen, PM2.5, etc.
3. **Manual Testing Mode**: Input fields in the side panel to simulate API data changes.
4. **Dual Calendar**: Gregorian and Hijri date display.
5. **Notification System**: Visual alerts and audio beeps.
6. **Historical Trends**: Data visualization using Recharts.
