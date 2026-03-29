import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BookedSlot, Event, AdminMessage } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Trash2, 
  Plus, 
  Image as ImageIcon, 
  Trophy, 
  CheckCircle2, 
  XCircle,
  Loader2,
  ChevronRight,
  LayoutDashboard,
  Megaphone,
  Settings,
  Save,
  Mail,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ConfirmationModal } from '../../components/ConfirmationModal';

export const AdminDashboard = () => {
  const [bookings, setBookings] = useState<BookedSlot[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'events' | 'messages' | 'settings'>('bookings');
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // Settings State
  const [settings, setSettings] = useState({
    id: 1,
    price_per_hour: 0,
    whatsapp_number: '',
    whatsapp_message_template: '',
    turf_name: '',
    address: '',
    map_url: '',
    admin_username: '',
    admin_password: ''
  });

  // Event Form State
  const [showEventForm, setShowEventForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    image: '',
    date: ''
  });

  useEffect(() => {
    // Role check removed for direct access
    // if (profile && profile.role !== 'admin') {
    //   navigate('/');
    //   return;
    // }
    fetchData();
    fetchSettings();

    // Real-time subscriptions
    const bookingsSub = supabase
      .channel('admin:bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => fetchData())
      .subscribe();

    const messagesSub = supabase
      .channel('admin:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_messages' }, (payload) => {
        setMessages(prev => [payload.new as AdminMessage, ...prev]);
      })
      .subscribe();

    return () => {
      bookingsSub.unsubscribe();
      messagesSub.unsubscribe();
    };
  }, [profile]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from('settings').select('*').single();
      if (data) {
        setSettings(data);
      } else if (error && error.code === 'PGRST116') {
        // No settings found, initialize with defaults if needed
        console.log('No settings found, using defaults');
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Ensure ID is set to 1 for the single-row configuration
      const settingsToSave = { ...settings, id: 1 };
      const { error } = await supabase.from('settings').upsert([settingsToSave]);
      
      if (!error) {
        alert('✅ Configuration saved successfully!');
      } else {
        console.error('Supabase Error:', error);
        if (error.code === '42P01') {
          alert('❌ Error: The "settings" table does not exist in your database. Please run the SQL setup script provided earlier.');
        } else {
          alert(`❌ Error saving configuration: ${error.message}`);
        }
      }
    } catch (err) {
      console.error('Error updating settings:', err);
      alert('❌ An unexpected error occurred. Check the console for details.');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*')
        .order('booking_date', { ascending: false });
      
      const { data: eventsData } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: messagesData } = await supabase
        .from('admin_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (bookingsData) setBookings(bookingsData);
      if (eventsData) setEvents(eventsData);
      if (messagesData) setMessages(messagesData);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    setBookingToCancel(id);
    setIsCancelModalOpen(true);
  };

  const confirmCancelBookingByAdmin = async () => {
    if (!bookingToCancel) return;
    const id = bookingToCancel;
    
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id);
      
      if (error) {
        alert(`❌ Error cancelling booking: ${error.message}`);
        return;
      }

      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
      
      // Send message to admin
      const booking = bookings.find(b => b.id === id);
      if (booking) {
        const { data: msgData, error: msgError } = await supabase.from('admin_messages').insert({
          content: `This booking has been canceled by Admin. Customer: ${booking.customer_name}, Date: ${booking.booking_date}, Slots: ${booking.slots.join(', ')}`,
          type: 'cancellation',
          booking_id: id,
          user_id: profile?.id
        }).select().single();
        
        if (msgError) console.error('Error sending admin message:', msgError);
        if (msgData) setMessages(prev => [msgData, ...prev]);
      }
    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert('❌ An unexpected error occurred.');
    } finally {
      setBookingToCancel(null);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('events')
        .insert([newEvent])
        .select()
        .single();
      
      if (!error) {
        setEvents(prev => [data, ...prev]);
        setShowEventForm(false);
        setNewEvent({ title: '', description: '', image: '', date: '' });
      }
    } catch (err) {
      console.error('Error adding event:', err);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);
      
      if (!error) {
        setEvents(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) {
      console.error('Error deleting event:', err);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      const { error } = await supabase.from('admin_messages').delete().eq('id', id);
      if (!error) {
        setMessages(prev => prev.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-green-600" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
              <LayoutDashboard size={20} />
            </div>
            <h1 className="text-xl font-black text-gray-900">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/')}
              className="text-sm font-bold text-gray-500 hover:text-green-600 transition-colors"
            >
              Back to App
            </button>
            <button 
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-bold text-sm rounded-xl transition-all"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Tabs */}
        <div className="flex gap-2 p-1.5 bg-white border border-gray-100 rounded-2xl w-fit shadow-sm">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'bookings' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Calendar size={18} />
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'events' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Megaphone size={18} />
            Banners & Events
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'messages' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Mail size={18} />
            Messages
            {messages.length > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                {messages.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'settings' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Settings size={18} />
            Turf Settings
          </button>
        </div>

        {activeTab === 'bookings' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-gray-900">Recent Bookings</h2>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{bookings.filter(b => b.status !== 'cancelled').length} Active</span>
            </div>
            
            <div className="grid gap-4">
              {bookings.filter(b => b.status !== 'cancelled').map((booking) => (
                <motion.div
                  key={booking.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      booking.status === 'cancelled' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                    }`}>
                      {booking.status === 'cancelled' ? <XCircle size={24} /> : <CheckCircle2 size={24} />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900">{booking.customer_name}</h3>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} />
                          {booking.booking_date}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone size={14} />
                          {booking.customer_phone}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {Array.isArray(booking.slots) && booking.slots.map(slot => (
                          <span key={slot} className="px-2 py-1 bg-gray-50 text-gray-600 text-[10px] font-bold rounded-lg border border-gray-100 flex items-center gap-1">
                            <Clock size={10} />
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {booking.status !== 'cancelled' && (
                    <button
                      onClick={() => handleCancelBooking(booking.id!)}
                      className="px-6 py-3 bg-red-50 text-red-600 font-bold text-sm rounded-xl hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} />
                      Cancel Booking
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        ) : activeTab === 'messages' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-gray-900">System Messages</h2>
              <p className="text-sm text-gray-500">{messages.length} notifications</p>
            </div>

            <div className="space-y-4">
              {messages.length > 0 ? (
                messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-start justify-between gap-4"
                  >
                    <div className="flex gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${message.type === 'cancellation' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                        {message.type === 'cancellation' ? <XCircle size={24} /> : <Mail size={24} />}
                      </div>
                      <div>
                        <p className="text-gray-900 font-bold leading-tight">{message.content}</p>
                        <p className="text-gray-400 text-xs mt-1 font-medium">
                          {new Date(message.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteMessage(message.id)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center">
                  <p className="text-gray-500 font-medium">No messages yet.</p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'events' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-gray-900">Active Banners</h2>
              <button
                onClick={() => setShowEventForm(true)}
                className="px-6 py-3 bg-green-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center gap-2"
              >
                <Plus size={18} />
                Add New Banner
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <motion.div
                  key={event.id}
                  layout
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-xl flex items-center justify-center hover:bg-red-500 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-green-600 font-bold text-xs uppercase tracking-widest">
                      <Calendar size={14} />
                      {event.date}
                    </div>
                    <h3 className="font-black text-gray-900 text-lg leading-tight">{event.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2">{event.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
            <div className="flex items-center gap-3 text-green-600">
              <Settings size={24} />
              <h2 className="text-xl font-black text-gray-900">Turf Configuration</h2>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Turf Name</label>
                  <input
                    type="text"
                    value={settings.turf_name}
                    onChange={e => setSettings({...settings, turf_name: e.target.value})}
                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Price Per Hour (₹)</label>
                  <input
                    type="number"
                    value={settings.price_per_hour}
                    onChange={e => setSettings({...settings, price_per_hour: Number(e.target.value)})}
                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">WhatsApp Number (with country code)</label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={e => setSettings({...settings, whatsapp_number: e.target.value})}
                  placeholder="919999999999"
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">WhatsApp Message Template</label>
                <textarea
                  value={settings.whatsapp_message_template}
                  onChange={e => setSettings({...settings, whatsapp_message_template: e.target.value})}
                  placeholder="Hello, I want to book a slot for {date} at {time}..."
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all h-32 resize-none"
                />
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Use {'{name}'}, {'{date}'}, {'{slots}'} as placeholders</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Address</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={e => setSettings({...settings, address: e.target.value})}
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Google Maps URL</label>
                <input
                  type="url"
                  value={settings.map_url}
                  onChange={e => setSettings({...settings, map_url: e.target.value})}
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 font-black text-red-600 uppercase tracking-wider">Admin Username</label>
                  <input
                    type="text"
                    value={settings.admin_username}
                    onChange={e => setSettings({...settings, admin_username: e.target.value})}
                    placeholder="New admin username"
                    className="w-full p-4 bg-red-50/30 border-2 border-red-100 rounded-2xl focus:border-red-500 outline-hidden transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 font-black text-red-600 uppercase tracking-wider">Admin Password</label>
                  <input
                    type="password"
                    value={settings.admin_password}
                    onChange={e => setSettings({...settings, admin_password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full p-4 bg-red-50/30 border-2 border-red-100 rounded-2xl focus:border-red-500 outline-hidden transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-green-600 text-white font-black rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center justify-center gap-2"
              >
                <Save size={20} />
                Save Configuration
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Event Form Modal */}
      <AnimatePresence>
        {showEventForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEventForm(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-3xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-6 bg-green-600 text-white flex justify-between items-center">
                <h2 className="text-xl font-black">Add New Banner</h2>
                <button onClick={() => setShowEventForm(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                  <XCircle size={24} />
                </button>
              </div>
              <form onSubmit={handleAddEvent} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Banner Title</label>
                  <input
                    type="text"
                    required
                    value={newEvent.title}
                    onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="e.g. Summer Football Cup"
                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Description</label>
                  <textarea
                    required
                    value={newEvent.description}
                    onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                    placeholder="Event details..."
                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Image URL</label>
                    <input
                      type="url"
                      required
                      value={newEvent.image}
                      onChange={e => setNewEvent({...newEvent, image: e.target.value})}
                      placeholder="https://..."
                      className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Date/Time Label</label>
                    <input
                      type="text"
                      required
                      value={newEvent.date}
                      onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                      placeholder="e.g. April 15-20"
                      className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-hidden transition-all"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-4 bg-green-600 text-white font-black rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 transition-all"
                >
                  Publish Banner
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={confirmCancelBookingByAdmin}
        title="Admin Cancellation"
        message="You really want to cancel the booking?"
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
      />
    </div>
  );
};
