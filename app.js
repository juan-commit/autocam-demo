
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

document.querySelector('main').addEventListener('click', event => {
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

// Portada, navegación por secciones y entradas al hacer scroll.
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const navLinks = [...header.querySelectorAll('.nav-links a')];
const navSections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
let headerHeight = 0;
let navFrame;

function updateNavigation() {
  navFrame = null;
  const readingLine = headerHeight + Math.min(window.innerHeight * .19, 130);
  let activeIndex = navSections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    activeIndex = navSections.length - 1;
  }
  navLinks.forEach((link, index) => {
    if (index === activeIndex) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function queueNavigation() {
  if (navFrame == null) navFrame = requestAnimationFrame(updateNavigation);
}

function measureHeader() {
  headerHeight = header.getBoundingClientRect().height;
  document.body.style.setProperty('--header-height', headerHeight + 'px');
  queueNavigation();
}
measureHeader();
new ResizeObserver(measureHeader).observe(header);
window.addEventListener('scroll', queueNavigation, { passive: true });
window.addEventListener('resize', queueNavigation);
window.addEventListener('hashchange', queueNavigation);

const photos = [...hero.querySelectorAll('.hero-media img')];
const pause = hero.querySelector('.hero-motion');
let activePhoto = 0;
let rotationTimer;
let heroVisible = false;
let paused = false;

function schedulePhoto() {
  clearTimeout(rotationTimer);
  if (motion.matches || paused || !heroVisible || document.hidden) return;
  rotationTimer = setTimeout(() => {
    const next = (activePhoto + 1) % photos.length;
    photos.forEach((photo, index) => {
      photo.classList.toggle('is-leaving', index === activePhoto);
      photo.classList.toggle('is-current', index === next);
    });
    activePhoto = next;
    schedulePhoto();
  }, 5600);
}
function updateMotion() {
  pause.hidden = motion.matches;
  schedulePhoto();
}
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  schedulePhoto();
}).observe(hero);
motion.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', schedulePhoto);
pause.addEventListener('click', () => {
  paused = !paused;
  pause.setAttribute('aria-pressed', String(paused));
  schedulePhoto();
});
updateMotion();

const revealTitles = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    revealTitles.unobserve(target);
    target.classList.remove('title-awaiting-scroll');
    if (motion.matches) continue;
    if (window.gsap) {
      gsap.fromTo(target, { opacity: 0, y: 10 }, {
        opacity: 1, y: 0, duration: .55, ease: 'power2.out', clearProps: 'opacity,transform'
      });
    } else {
      target.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: 550, easing: 'ease-out'
      });
    }
  }
}, { threshold: .18, rootMargin: '0px 0px -4% 0px' });

document.querySelectorAll('main .section h2').forEach(title => {
  title.classList.add('title-awaiting-scroll');
  revealTitles.observe(title);
});
