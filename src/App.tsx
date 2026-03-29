import { useState, useMemo, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ImageCarousel } from './features/turf/ImageCarousel';
import { TurfInfo } from './features/turf/TurfInfo';
import { DateSelector } from './features/booking/DateSelector';
import { TimeSlot } from './features/booking/TimeSlot';
import { TurfMap } from './features/turf/TurfMap';
import { EventBannerSlider } from './features/turf/EventBannerSlider';
import { BookingModal } from './features/booking/BookingModal';
import { generateTimeSlots, formatWhatsAppUrl, formatDate } from './utils/helpers';
import { TURF_CONFIG } from './turfConfig';
import { SlotStatus, BookedSlot, Event } from './types';
import { motion } from 'motion/react';
import { Clock, Info, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { supabase } from './lib/supabase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './features/auth/Login';
import { AdminDashboard } from './features/admin/AdminDashboard';
import { ConfirmationModal } from './components/ConfirmationModal';

const data = TURF_CONFIG;

function HomePage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [dbBookings, setDbBookings] = useState<any[]>([]);
  const [dbEvents, setDbEvents] = useState<Event[]>([]);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);
  const [settings, setSettings] = useState({
    id: 1,
    turf_name: data.turf.name,
    price_per_hour: data.turf.pricePerHour,
    whatsapp_number: data.turf.whatsappNumber,
    whatsapp_message_template: data.turf.whatsappMessageTemplate,
    address: data.turf.address,
    map_url: data.turf.googleMapsUrl
  });
  const bookingSectionRef = useRef<HTMLElement>(null);
  const myBookingsRef = useRef<HTMLElement>(null);
  // const { user } = useAuth();

  const timeSlots = useMemo(() => generateTimeSlots(), []);

  useEffect(() => {
    fetchRealtimeData();
    fetchSettings();
    
    // Subscribe to real-time changes
    const bookingsSubscription = supabase
      .channel('public:bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        fetchRealtimeData();
      })
      .subscribe();

    const eventsSubscription = supabase
      .channel('public:events')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, () => {
        fetchRealtimeData();
      })
      .subscribe();

    const settingsSubscription = supabase
      .channel('public:settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => {
        fetchSettings();
      })
      .subscribe();

    return () => {
      bookingsSubscription.unsubscribe();
      eventsSubscription.unsubscribe();
      settingsSubscription.unsubscribe();
    };
  }, []);

  const fetchSettings = async () => {
    try {
      const { data: settingsData } = await supabase.from('settings').select('*').single();
      if (settingsData) {
        setSettings(settingsData);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    }
  };

  const fetchRealtimeData = async () => {
    const { data: bookings } = await supabase
      .from('bookings')
      .select('*')
      .neq('status', 'cancelled');
    
    const { data: events } = await supabase
      .from('events')
      .select('*')
      .eq('is_active', true);

    if (bookings) setDbBookings(bookings);
    if (events) setDbEvents(events);
  };

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToMyBookings = () => {
    myBookingsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getSlotStatus = (time: string): SlotStatus => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    
    // Check dynamic bookings from Supabase
    const isBooked = dbBookings.some(
      (booking) => booking.booking_date === dateStr && Array.isArray(booking.slots) && booking.slots.includes(time)
    );
    if (isBooked) return 'booked';

    // Check static booked slots from config (fallback/initial data)
    const isStaticBooked = data.bookedSlots.some(
      (slot) => slot.date === dateStr && slot.time === time
    );
    if (isStaticBooked) return 'booked';

    if (selectedSlots.includes(time)) return 'selected';
    return 'available';
  };

  const toggleSlot = (time: string) => {
    setSelectedSlots(prev => 
      prev.includes(time) 
        ? prev.filter(t => t !== time) 
        : [...prev, time].sort((a, b) => {
            const getMinutes = (t: string) => {
              const [timePart, ampm] = t.split(' ');
              let [h, m] = timePart.split(':').map(Number);
              if (ampm === 'PM' && h !== 12) h += 12;
              if (ampm === 'AM' && h === 12) h = 0;
              return h * 60 + m;
            };
            return getMinutes(a) - getMinutes(b);
          })
    );
  };

  const handleBookingSubmit = async (name: string, phone: string) => {
    // if (!user) {
    //   alert('Please sign in to book a slot');
    //   return;
    // }

    setIsBooking(true);
    const slotsStr = selectedSlots.join(', ');
    const dateStr = formatDate(selectedDate);
    
    let message = settings.whatsapp_message_template;
    message = message.replace('{date}', dateStr);
    message = message.replace('{slots}', slotsStr);
    message = message.replace('{name}', name);
    message = message.replace('{phone}', phone);

    const url = formatWhatsAppUrl(settings.whatsapp_number, message);

    try {
      const { error } = await supabase
        .from('bookings')
        .insert([
          {
            turf_id: data.turf.id,
            turf_name: settings.turf_name,
            customer_name: name,
            customer_phone: phone,
            booking_date: selectedDate.toISOString().split('T')[0],
            slots: selectedSlots,
            total_price: selectedSlots.length * settings.price_per_hour,
            status: 'pending',
            user_id: 'guest'
          }
        ]);

      if (error) {
        console.error('Supabase Insert Error:', error);
        if (error.code === '42P01') {
          alert('❌ Error: The "bookings" table does not exist in your database. Please create it in the Supabase SQL Editor.');
        } else if (error.code === '42501') {
          alert('❌ Permission Denied: Please disable RLS on the "bookings" table or add a policy to allow inserts.');
        } else {
          alert(`❌ Failed to save booking: ${error.message}`);
        }
        return;
      }

      window.open(url, '_blank');
      setSelectedSlots([]);
      setIsModalOpen(false);
      fetchRealtimeData(); // Refresh data immediately
    } catch (err) {
      console.error('Booking error:', err);
      alert('❌ An unexpected error occurred. Please check the console.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancelMyBooking = async (id: string) => {
    setBookingToCancel(id);
    setIsCancelModalOpen(true);
  };

  const confirmCancelBooking = async () => {
    if (!bookingToCancel) return;
    const id = bookingToCancel;
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id);
      
      if (error) {
        alert(`❌ Error cancelling booking: ${error.message}`);
        throw error;
      }

      // Send message to admin
      const booking = dbBookings.find(b => b.id === id);
      if (booking) {
        const { error: msgError } = await supabase.from('admin_messages').insert({
          content: `This booking has been canceled. Customer: ${booking.customer_name}, Date: ${booking.booking_date}, Slots: ${booking.slots.join(', ')}`,
          type: 'cancellation',
          booking_id: id,
          user_id: 'guest'
        });
        if (msgError) console.error('Error sending admin message:', msgError);
      }

      await fetchRealtimeData();
      // toast/alert replaced by manual check in modal or just closing it
    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert('❌ An unexpected error occurred while cancelling the booking.');
    } finally {
      setBookingToCancel(null);
    }
  };

  const myBookings = useMemo(() => {
    // if (!user) return [];
    // return dbBookings.filter(b => b.user_id === user.id && b.status !== 'cancelled');
    return [];
  }, [dbBookings]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-green-100 selection:text-green-900">
      <Navbar 
        onBookClick={scrollToBooking} 
        onMyBookingsClick={scrollToMyBookings}
        turfName={settings.turf_name} 
      />

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-12">
        {/* Hero Section */}
        <section className="grid lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ImageCarousel images={data.turf.images} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            <TurfInfo turf={{
              ...data.turf,
              name: settings.turf_name,
              pricePerHour: settings.price_per_hour,
              address: settings.address
            }} />
            <EventBannerSlider events={dbEvents.length > 0 ? dbEvents : data.events} />
          </motion.div>
        </section>

        {/* Booking Section */}
        <section 
          ref={bookingSectionRef}
          className="space-y-8 bg-white p-6 md:p-10 rounded-3xl border border-gray-100 shadow-sm scroll-mt-24"
        >
          <DateSelector selectedDate={selectedDate} onDateChange={(d) => {
            setSelectedDate(d);
            setSelectedSlots([]);
          }} />

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-900 font-bold text-xl">
                <Clock size={24} className="text-green-600" />
                <h2>Available Slots</h2>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold uppercase tracking-widest">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-white border border-gray-200" />
                  <span className="text-gray-500">Day</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-gray-900" />
                  <span className="text-gray-500">Night</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-gray-200" />
                  <span className="text-gray-500">Booked</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {timeSlots.map((time) => (
                <TimeSlot
                  key={time}
                  time={time}
                  status={getSlotStatus(time)}
                  onClick={() => toggleSlot(time)}
                />
              ))}
            </div>
          </div>

          {selectedSlots.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row items-center justify-between p-6 bg-green-50 rounded-2xl border border-green-100 gap-4"
            >
              <div>
                <p className="text-green-800 font-semibold">Selected {selectedSlots.length} Slot{selectedSlots.length > 1 ? 's' : ''}</p>
                <p className="text-gray-600 text-sm">
                  {formatDate(selectedDate)} • <span className="font-bold text-gray-900">{selectedSlots.join(', ')}</span>
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full sm:w-auto px-10 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-200 transition-all active:scale-95"
              >
                Confirm Booking
              </button>
            </motion.div>
          )}
        </section>

        <TurfMap address={settings.address} googleMapsUrl={settings.map_url} />
      </main>

      <BookingModal
        isOpen={isModalOpen}
        isLoading={isBooking}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleBookingSubmit}
        selectedDate={formatDate(selectedDate)}
        selectedSlots={selectedSlots}
      />

      <ConfirmationModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={confirmCancelBooking}
        title="Cancel Booking"
        message="You really want to cancel the booking?"
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
