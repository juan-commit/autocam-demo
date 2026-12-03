
const reservation = document.querySelector('#reserva');
const picker = reservation.elements.service;
const notice = document.querySelector('#reserva-estado');

const comboGrid = document.querySelector('#comparacion');
comboGrid.innerHTML = combos.map(({id, name, price, includes, conditions}) => {
  const message = 'Hola, quisiera consultar el precio y disponibilidad de ' + name + '.';
  const whatsapp = 'https://wa.me/50587934238?text=' + encodeURIComponent(message);
  return `<article class="card combo-card"><div>
    <h3>${name}</h3>
    <p class="combo-price">${price}</p>
    <p>${includes}</p>
    <p class="combo-conditions">${conditions}</p>
    <div class="combo-actions">
      <a class="button wa-cta" href="${whatsapp}" target="_blank" rel="noopener"><img class="wa-icon" src="./assets/whatsapp.svg" alt="" width="20" height="20">Cotizá por WhatsApp</a>
      <a class="outline" href="#reservas" data-combo="${id}">Elegir combo</a>
    </div>
  </div></article>`;
}).join('');

picker.append(new Option('Elegí un combo', ''), ...Object.entries(options).map(([id, name]) => new Option(name, id)));
reservation.elements.date.min = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Managua'}).format(new Date());

comboGrid.addEventListener('click', event => {
  const choice = event.target.closest('[data-combo]');
  if (choice) {
    picker.value = choice.dataset.combo;
    reservation.elements.name.focus({preventScroll: true});
  }
});

reservation.addEventListener('submit', event => {
  event.preventDefault();
  const {name, plate: inputPlate, phone, service, date, time} = Object.fromEntries(new FormData(reservation));
  const plate = normalizePlate(inputPlate.trim());
  if (!name.trim() || !/^[A-Z0-9]{4,12}$/.test(plate) || !Object.hasOwn(options, service)) {
    notice.textContent = 'Completá el nombre, el combo y una placa ficticia de 4 a 12 letras o números.';
    return;
  }
  const contact = whatsappNumber(phone);
  if (phone.trim() && !contact) {
    notice.textContent = 'Indicá un WhatsApp de Nicaragua o un número internacional con + y código de país.';
    return;
  }
  try {
    addDemoReservation({id: crypto.randomUUID(), name: name.trim(), plate, phone: contact, service, date, time});
    reservation.reset();
    notice.textContent = 'Cita pendiente. Podés verla en Administrador desde este navegador.';
  } catch {
    notice.textContent = 'No se pudo guardar la cita en este navegador.';
  }
});
