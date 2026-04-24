# Eye Care Reminder

## Overview
Eye Care Reminder is a simple PWA (Progressive Web App) that helps reduce eye strain by reminding users to follow the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds.

## Features
- **20-20-20 Timer**: Countdown timer for work intervals (default 20 minutes)
- **Break Reminder**: Full-screen reminder when time is up
- **Visual Guide**: Shows where to look (20 feet away) during breaks
- **Break Countdown**: 20-second countdown during break time
- **Statistics Tracking**: Tracks daily and weekly completed intervals
- **Customizable Settings**: Adjust work/break intervals, sound, and vibration
- **Notifications**: Sound and vibration alerts when break time starts
- **PWA Features**: Offline capability, home screen installation, service worker support
- **Privacy Focused**: All data stored locally in browser storage (no accounts/servers)

## How It Works
1. Set your preferred work interval (default: 20 minutes)
2. Start the timer
3. When the timer reaches zero, a full-screen reminder appears
4. Follow the visual guide to look 20 feet away for 20 seconds
5. Mark break as complete to start the next interval
6. View your progress in the statistics section

## Technical Implementation
- Built with HTML5, CSS3, and vanilla JavaScript
- Uses localStorage for saving settings and statistics
- Service worker for PWA functionality (offline support)
- Web Audio API for notification sounds
- Vibration API for haptic feedback (where supported)
- Responsive design for mobile and desktop

## File Structure
- `index.html` - Main HTML structure
- `style.css` - Styling and layout
- `script.js` - Application logic and functionality
- `README.md` - This file

## Privacy Notice
This application stores all data locally in your browser's localStorage. No data is transmitted to external servers, ensuring complete privacy of your usage patterns.