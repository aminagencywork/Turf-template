import { BookingData } from './types';

/**
 * TURF CONFIGURATION FILE
 * 
 * Edit this file to customize the application for different turf owners.
 * All details like name, address, contact, and images are managed here.
 */

export const TURF_CONFIG: BookingData = {
  turf: {
    id: "turf-1",
    name: "Arena 57 - Premium Football Turf",
    address: "Plot No. 45, Hitech City, Hyderabad, Telangana 500081",
    phone: "+7758846111",
    whatsappNumber: "919284150234",
    whatsappMessageTemplate: "Hi, I want to book turf slots on {date} for the following times: {slots}. My name is {name} and my number is {phone}.",
    images: [
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&q=80&w=1200"
    ],
    pricePerHour: 1200,
    openingTime: "00:00",
    closingTime: "23:59",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Arena+57+Premium+Football+Turf+Hitech+City+Hyderabad",
    adminUsername: "ameen",
    adminPassword: "ameen"
  },
  bookedSlots: [
    { "date": "2026-03-27", "time": "8:00 AM", "status": "confirmed" },
    { "date": "2026-03-27", "time": "6:00 PM", "status": "confirmed" },
    { "date": "2026-03-28", "time": "10:00 AM", "status": "confirmed" }
  ],
  events: [
    {
      "id": "event-1",
      "title": "Summer Football Cup 2026",
      "description": "Register now for the biggest 7-a-side tournament in the city!",
      "image": "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&q=80&w=1200",
      "date": "April 15-20"
    },
    {
      "id": "event-2",
      "title": "Midnight Madness League",
      "description": "Weekly night league starting from next month. Limited slots!",
      "image": "https://images.unsplash.com/photo-1518605336397-90db35f53951?auto=format&fit=crop&q=80&w=1200",
      "date": "Starting May 1"
    },
    {
      "id": "event-3",
      "title": "Kids Coaching Camp",
      "description": "Professional coaching for kids aged 8-14 every weekend.",
      "image": "https://images.unsplash.com/photo-1510566337590-2fc1f21d0faa?auto=format&fit=crop&q=80&w=1200",
      "date": "Every Sat-Sun"
    }
  ]
};
