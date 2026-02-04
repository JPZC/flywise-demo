export const getAirlineColor = (name: string): string => {
  const colors = [
    '#dc2626', '#ea580c', '#d97706', '#65a30d', '#16a34a', 
    '#059669', '#0891b2', '#0284c7', '#2563eb', '#4f46e5', 
    '#7c3aed', '#c026d3', '#db2777',
  ];
  if (!name) return colors[8]; 
  const charCode = name.charCodeAt(0);
  return colors[charCode % colors.length];
};