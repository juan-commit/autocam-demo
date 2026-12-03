const combos = [
  {
    id: 'lavado',
    name: 'Lavado general completo',
    includes: 'Carrocería, aspirado, chasis, motor, engrase y esprayado.',
    price: 'Desde C$1,100',
    conditions: 'Doble cabina C$1,100. Land Cruiser o Prado C$1,200. Pago en efectivo.',
  },
  {
    id: 'aceite',
    name: 'Cambio de aceite con lavado y aspirado',
    includes: 'Cambio de aceite con lavado de carrocería y aspirado incluidos.',
    price: 'Precio por consultar',
    conditions: 'Sedanes y camionetas. Pago en efectivo.',
  },
];
const options = Object.fromEntries(combos.map(({id, name}) => [id, name]));
