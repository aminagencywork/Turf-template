export const formatWhatsAppUrl = (
  phoneNumber: string,
  message: string
): string => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const generateTimeSlots = (): string[] => {
  const slots: string[] = [];
  for (let i = 0; i < 24; i++) {
    const hour = i % 12 === 0 ? 12 : i % 12;
    const ampm = i < 12 ? 'AM' : 'PM';
    slots.push(`${hour}:00 ${ampm}`);
  }
  return slots;
};

export const isNightTime = (timeStr: string): boolean => {
  const [time, ampm] = timeStr.split(' ');
  const hour = parseInt(time.split(':')[0]);
  
  // 6 PM to 6 AM is night
  if (ampm === 'PM') {
    return hour >= 6 && hour < 12;
  } else {
    // AM
    return hour < 6 || hour === 12;
  }
};
