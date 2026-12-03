const key='autocam.demo.citas.v1';

function demoReservations(){
  const saved=localStorage.getItem(key);
  return saved?JSON.parse(saved):[];
}
function addDemoReservation(row){
  const rows=demoReservations();
  if(!rows.some(existing=>existing.id===row.id)){
    localStorage.setItem(key,JSON.stringify([{...row,status:'Pendiente'},...rows]));
  }
}
function updateDemoReservation(id,status,notes=''){
  const rows=demoReservations();
  const row=rows.find(item=>item.id===id);
  const transitions = {
    Pendiente: ['Confirmada', 'Cancelada'],
    Confirmada: ['Completada', 'Cancelada'],
  };
  if (!row || !transitions[row.status]?.includes(status)) return false;
  if (status === 'Completada') {
    row.completedAt = new Date().toISOString();
    row.notes = notes.trim();
  }
  row.status=status;
  localStorage.setItem(key,JSON.stringify(rows));
  return true;
}

function normalizePlate(value) {
  return value.toUpperCase().replace(/[ -]/g, '');
}

function vehicleHistory(plate) {
  const key = normalizePlate(plate);
  return demoReservations()
    .filter(row => row.status === 'Completada' && row.plate === key)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

function whatsappNumber(value) {
  const cleaned = value.trim();
  if (!/^\+?[\d ()-]+$/.test(cleaned)) return '';
  const digits = cleaned.replace(/\D/g, '');
  if (cleaned.startsWith('+')) return /^[1-9]\d{7,14}$/.test(digits) ? digits : '';
  if (/^\d{8}$/.test(digits)) return '505' + digits;
  return /^505\d{8}$/.test(digits) ? digits : '';
}
