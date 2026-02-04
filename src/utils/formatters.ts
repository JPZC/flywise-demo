export const formatTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export const formatClassLabel = (text: string): string => {
  if (!text) return '';
  return text.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export const formatFlightClassLabel = (text: string): string => {
  if (!text) return '';
  return text.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export const formatDateShort = (dateStr: string) => {
  const date = new Date(dateStr);
  const utcDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
  return utcDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};