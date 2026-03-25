# Google Maps Integration Setup Guide

## Overview
The Ride Booking App now includes an integrated Google Maps feature that allows users to:
- 📍 Select pickup and drop-off locations directly on an interactive map
- 🗺️ View real-time route visualization between locations
- 📏 Auto-calculate distance using the Directions API
- 🎯 Get address details using the Geocoding API
- 💾 Store location coordinates and formatted addresses

## Prerequisites

### 1. Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable billing for your project (required for Maps API)

### 2. Enable Required APIs
In the Google Cloud Console, enable these APIs:
- **Maps JavaScript API** - For map rendering and interaction
- **Directions API** - For route calculation and distance
- **Geocoding API** - For converting coordinates to addresses

**Steps:**
1. Go to "APIs & Services" > "Library"
2. Search for "Maps JavaScript API" > Click Enable
3. Search for "Directions API" > Click Enable
4. Search for "Geocoding API" > Click Enable

### 3. Create an API Key
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the generated API key

### 4. Configure Your Application

#### Option A: Local Development (.env.local)
Create or update `frontend/.env.local`:
```env
VITE_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
```

Replace `YOUR_API_KEY_HERE` with your actual Google Maps API key.

#### Option B: Production (.env)
Create or update `frontend/.env`:
```env
VITE_GOOGLE_MAPS_API_KEY=YOUR_PRODUCTION_API_KEY
```

### 5. Restart the Application
```bash
# If running locally
cd frontend
npm run dev

# If using Docker
docker compose restart frontend
```

## Features

### Map Selection Mode
Users can toggle between two location entry methods:

1. **Type Address Mode** 
   - Manual text input for pickup and drop locations
   - Easy for users who know their addresses

2. **Use Map Mode**
   - Interactive Google Map of the area
   - Click on map to select locations
   - Auto-geocoding to get addresses from coordinates
   - Visual markers and route display
   - Real-time distance calculation

### Location Selection Workflow
1. User clicks "Use Map" button
2. Map loads showing the default area (Delhi, India)
3. Click on map to select **Pickup location** (green marker 📍)
4. Click on map again to select **Drop location** (blue marker 📍)
5. Route is automatically drawn between locations
6. Distance is calculated and updated in the form
7. Location cards display formatted addresses

### Distance Calculation
- Uses Google Directions API
- Returns driving distance in kilometers
- Rounds to 1 decimal place (e.g., 8.5 km)
- Automatically updates the fare estimate

### Address Display
- Formatted addresses from Google Geocoding API
- Shows in location summary cards
- Full address shown in location info windows on map

## API Response Handling

### Directions API
- Calculates optimal driving route
- Returns route polyline (displayed as green line on map)
- Provides distance and duration information
- Fits map bounds to show both locations

### Geocoding API
- Converts lat/lng coordinates to human-readable addresses
- Handles "no results" cases gracefully
- Falls back to coordinate display if address unavailable

## Error Handling

The map component handles common errors:
- Missing API key → Shows configuration error message
- Invalid locations → Shows distance calculation error
- Network issues → Displays error notification with retry option
- Empty selections → Form validation prevents submission

## Code Structure

### GoogleMap.jsx Component
Located at: `frontend/src/components/GoogleMap.jsx`

**Key Functions:**
- `handleMapClick()` - Processes map clicks for location selection
- `geocodeCoordinates()` - Converts coordinates to addresses
- `calculateDistance()` - Computes route and distance via Directions API
- `LoadScript` - Manages Google Maps API loading

**Props:**
- `pickup` (string) - Pickup location address
- `drop` (string) - Drop location address
- `distance` (number) - Calculated distance in km
- `onPickupChange` (function) - Callback when pickup is selected
- `onDropChange` (function) - Callback when drop is selected
- `onDistanceChange` (function) - Callback when distance is calculated

### BookRide.jsx Integration
- Conditionally renders GoogleMap or form inputs
- Passes form state and handlers to map component
- Updates form distance automatically from API
- Includes map toggle buttons with smooth animations

## Important Notes

⚠️ **API Key Security:**
- Never commit your API key to version control
- Use `.env.local` for local development (ignored by git)
- Use environment variables or secrets manager for production
- Consider implementing API key restrictions in Google Cloud Console

⚠️ **API Quotas:**
- Google Maps APIs have usage quotas and billing
- Monitor usage in Google Cloud Console
- Set appropriate billing alerts
- Consider daily quotas for production apps

⚠️ **Browser Support:**
- Works on all modern browsers
- Map interactions require JavaScript enabled
- Mobile-responsive design included

## Troubleshooting

### "Map fails to load" / "API key not configured"
- Check that `VITE_GOOGLE_MAPS_API_KEY` is set in `.env` or `.env.local`
- Verify the API key is valid in Google Cloud Console
- Ensure Maps JavaScript API is enabled

### "Missing Directions API"
- Verify Directions API is enabled in Google Cloud Console
- Check API key has access to Directions API

### "Addresses not showing"
- Verify Geocoding API is enabled
- Check browser console for error messages
- Ensure map coordinates are valid

### Large chunk size warning
- This is expected with Google Maps library (~200+ KB)
- The app still runs and functions correctly
- Consider code-splitting if concerned about performance

## Browser Console Debugging
If you encounter issues, check the browser console for:
- Network errors loading Google Maps API
- Invalid API key errors
- Directions API failures
- Geocoding issues

## Example Workflow
1. User visits "Book Your Ride" page
2. Clicks "Use Map" button
3. Map displays with default center (Delhi)
4. User clicks pickup location → Map shows green marker
5. User clicks drop location → Blue marker appears, route draws
6. Distance shows: "8.5 km"
7. Fare updates automatically: "₹(8.5 × 15) + 50 = ₹177.50"
8. User selects vehicle and completes booking

## Support
For Google Maps API issues, visit:
- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [Google Directions API Guide](https://developers.google.com/maps/documentation/directions)
- [Google Geocoding API Guide](https://developers.google.com/maps/documentation/geocoding)
