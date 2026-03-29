export interface Turf {
  id: string;
  name: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  whatsappMessageTemplate: string;
  images: string[];
  pricePerHour: number;
  openingTime: string;
  closingTime: string;
  googleMapsUrl: string;
  adminUsername?: string;
  adminPassword?: string;
}

export interface BookedSlot {
  id?: string;
  date: string;
  time: string;
  user_id?: string;
  customer_name?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  is_active?: boolean;
}

export interface Profile {
  id: string;
  role: 'user' | 'admin';
  full_name?: string;
  phone?: string;
}

export interface AdminMessage {
  id: string;
  created_at: string;
  content: string;
  type: 'cancellation' | 'system';
  booking_id?: string;
  user_id?: string;
}

export interface BookingData {
  turf: Turf;
  bookedSlots: BookedSlot[];
  events: Event[];
}

export type SlotStatus = 'available' | 'booked' | 'selected';
