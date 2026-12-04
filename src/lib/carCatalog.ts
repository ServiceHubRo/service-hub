/**
 * The list of makes and models the car forms offer (Eduard, 4 Dec 2026): one spelling for each car,
 * so "VW", "Volkswagen" and "Wolksvagen" never become three makes in history, reports and fleets.
 *
 * The list is a help, not a rule: every form also has „Altă marcă” and „Alt model”, and a car saved
 * before the list (or any text) keeps working. The database stores plain text, as before.
 * Models are written without the generation ("Golf", not "Golf 7"); the year says which one.
 */

export interface CarMake {
  name: string;
  models: readonly string[];
}

/** The makes most cars in Romania have, in this order, shown first. */
const FREQUENT: readonly CarMake[] = [
  { name: 'Dacia', models: ['1300', '1310', 'Bigster', 'Dokker', 'Duster', 'Jogger', 'Lodgy', 'Logan', 'Sandero', 'Sandero Stepway', 'Solenza', 'Spring'] },
  { name: 'Volkswagen', models: ['Amarok', 'Arteon', 'Bora', 'Caddy', 'Crafter', 'Fox', 'Golf', 'ID.3', 'ID.4', 'Jetta', 'Lupo', 'Multivan', 'Passat', 'Polo', 'Sharan', 'T-Cross', 'T-Roc', 'Tiguan', 'Touareg', 'Touran', 'Transporter', 'Up'] },
  { name: 'Skoda', models: ['Enyaq', 'Fabia', 'Kamiq', 'Karoq', 'Kodiaq', 'Octavia', 'Rapid', 'Roomster', 'Scala', 'Superb', 'Yeti'] },
  { name: 'Opel', models: ['Adam', 'Agila', 'Antara', 'Astra', 'Combo', 'Corsa', 'Crossland', 'Grandland', 'Insignia', 'Meriva', 'Mokka', 'Movano', 'Omega', 'Vectra', 'Vivaro', 'Zafira'] },
  { name: 'Renault', models: ['Arkana', 'Captur', 'Clio', 'Espace', 'Fluence', 'Kadjar', 'Kangoo', 'Koleos', 'Laguna', 'Master', 'Megane', 'Scenic', 'Symbol', 'Talisman', 'Trafic', 'Twingo', 'Zoe'] },
  { name: 'Ford', models: ['C-Max', 'EcoSport', 'Fiesta', 'Focus', 'Fusion', 'Galaxy', 'Ka', 'Kuga', 'Mondeo', 'Mustang', 'Puma', 'Ranger', 'S-Max', 'Tourneo', 'Transit', 'Transit Connect'] },
  { name: 'BMW', models: ['i3', 'Seria 1', 'Seria 2', 'Seria 3', 'Seria 4', 'Seria 5', 'Seria 7', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'Z4'] },
  { name: 'Audi', models: ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'e-tron', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'TT'] },
  { name: 'Mercedes-Benz', models: ['Citan', 'Clasa A', 'Clasa B', 'Clasa C', 'Clasa E', 'Clasa S', 'CLA', 'CLS', 'GLA', 'GLC', 'GLE', 'GLK', 'ML', 'Sprinter', 'Viano', 'Vito'] },
  { name: 'Toyota', models: ['Auris', 'Avensis', 'Aygo', 'Camry', 'C-HR', 'Corolla', 'Highlander', 'Hilux', 'Land Cruiser', 'Prius', 'Proace', 'RAV4', 'Verso', 'Yaris'] },
  { name: 'Hyundai', models: ['Accent', 'Bayon', 'Elantra', 'Getz', 'Ioniq', 'i10', 'i20', 'i30', 'i40', 'ix35', 'Kona', 'Matrix', 'Santa Fe', 'Tucson'] },
  { name: 'Peugeot', models: ['107', '108', '206', '207', '208', '301', '307', '308', '407', '508', '2008', '3008', '5008', 'Boxer', 'Expert', 'Partner', 'Rifter'] },
];

/** The other makes, alphabetical (the list is sorted again below, so a new one can go anywhere). */
const OTHERS: readonly CarMake[] = [
  { name: 'Alfa Romeo', models: ['147', '156', '159', 'Giulia', 'Giulietta', 'MiTo', 'Stelvio'] },
  { name: 'Chevrolet', models: ['Aveo', 'Captiva', 'Cruze', 'Lacetti', 'Matiz', 'Spark'] },
  { name: 'Chrysler', models: ['300C', 'PT Cruiser', 'Voyager'] },
  { name: 'Citroen', models: ['Berlingo', 'C1', 'C2', 'C3', 'C3 Picasso', 'C4', 'C4 Cactus', 'C4 Picasso', 'C5', 'DS3', 'Jumper', 'Jumpy', 'Nemo', 'Xsara'] },
  { name: 'Cupra', models: ['Born', 'Formentor', 'Leon'] },
  { name: 'Daewoo', models: ['Lanos', 'Matiz', 'Nexia', 'Nubira'] },
  { name: 'Dodge', models: ['Caliber', 'Journey', 'Ram'] },
  { name: 'Fiat', models: ['500', '500L', 'Bravo', 'Doblo', 'Ducato', 'Fiorino', 'Grande Punto', 'Linea', 'Panda', 'Punto', 'Qubo', 'Scudo', 'Stilo', 'Tipo'] },
  { name: 'Honda', models: ['Accord', 'Civic', 'CR-V', 'FR-V', 'HR-V', 'Jazz'] },
  { name: 'Infiniti', models: ['Q30', 'Q50', 'QX50'] },
  { name: 'Iveco', models: ['Daily'] },
  { name: 'Jaguar', models: ['F-Pace', 'X-Type', 'XE', 'XF'] },
  { name: 'Jeep', models: ['Cherokee', 'Compass', 'Grand Cherokee', 'Renegade', 'Wrangler'] },
  { name: 'Kia', models: ['Carens', 'Ceed', 'Niro', 'Optima', 'Picanto', 'Rio', 'Sorento', 'Soul', 'Sportage', 'Stonic', 'Venga'] },
  { name: 'Lada', models: ['2107', 'Granta', 'Niva', 'Vesta'] },
  { name: 'Lancia', models: ['Delta', 'Ypsilon'] },
  { name: 'Land Rover', models: ['Defender', 'Discovery', 'Freelander', 'Range Rover', 'Range Rover Evoque', 'Range Rover Sport'] },
  { name: 'Lexus', models: ['CT', 'IS', 'NX', 'RX'] },
  { name: 'Mazda', models: ['2', '3', '5', '6', 'CX-3', 'CX-30', 'CX-5', 'MX-5'] },
  { name: 'MG', models: ['HS', 'MG4', 'ZS'] },
  { name: 'Mini', models: ['Clubman', 'Cooper', 'Countryman', 'One'] },
  { name: 'Mitsubishi', models: ['ASX', 'Colt', 'L200', 'Lancer', 'Outlander', 'Pajero', 'Space Star'] },
  { name: 'Nissan', models: ['Almera', 'Juke', 'Leaf', 'Micra', 'Navara', 'Note', 'Primera', 'Pulsar', 'Qashqai', 'X-Trail'] },
  { name: 'Porsche', models: ['911', 'Boxster', 'Cayenne', 'Macan', 'Panamera'] },
  { name: 'Rover', models: ['25', '45', '75'] },
  { name: 'Saab', models: ['9-3', '9-5'] },
  { name: 'Seat', models: ['Alhambra', 'Altea', 'Arona', 'Ateca', 'Cordoba', 'Ibiza', 'Leon', 'Tarraco', 'Toledo'] },
  { name: 'Smart', models: ['Forfour', 'Fortwo'] },
  { name: 'SsangYong', models: ['Korando', 'Rexton', 'Tivoli'] },
  { name: 'Subaru', models: ['Forester', 'Impreza', 'Legacy', 'Outback', 'XV'] },
  { name: 'Suzuki', models: ['Alto', 'Baleno', 'Ignis', 'Jimny', 'Splash', 'Swift', 'SX4', 'Vitara'] },
  { name: 'Tesla', models: ['Model 3', 'Model S', 'Model X', 'Model Y'] },
  { name: 'Volvo', models: ['S40', 'S60', 'S80', 'S90', 'V40', 'V50', 'V60', 'V70', 'V90', 'XC40', 'XC60', 'XC90'] },
];

const byName = (a: CarMake, b: CarMake) => a.name.localeCompare(b.name, 'en');
const byModel = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
const sortModels = (m: CarMake): CarMake => ({ name: m.name, models: [...m.models].sort(byModel) });

export const FREQUENT_MAKES: readonly CarMake[] = FREQUENT.map(sortModels);
export const OTHER_MAKES: readonly CarMake[] = OTHERS.map(sortModels).sort(byName);
export const ALL_MAKES: readonly CarMake[] = [...FREQUENT_MAKES, ...OTHER_MAKES];

/** Spellings people used before the list, mapped to the make they mean. */
const ALIASES: Readonly<Record<string, string>> = {
  vw: 'Volkswagen',
  mercedes: 'Mercedes-Benz',
  'mercedes benz': 'Mercedes-Benz',
  merc: 'Mercedes-Benz',
  'land-rover': 'Land Rover',
  landrover: 'Land Rover',
  citroën: 'Citroen',
  škoda: 'Skoda',
  ssangyong: 'SsangYong',
  'alfa-romeo': 'Alfa Romeo',
  alfa: 'Alfa Romeo',
};

const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** The make of the list that a text means ("vw", "volkswagen "), or null for any other text. */
export function findMake(text: string): CarMake | null {
  const k = key(text);
  if (!k) return null;
  const name = ALIASES[k];
  return ALL_MAKES.find((m) => m.name === name || key(m.name) === k) ?? null;
}

/** The model of a make that a text means ("golf", "GOLF"), or null (a text such as "Golf 7" stays as typed). */
export function findModel(make: CarMake, text: string): string | null {
  const k = key(text);
  if (!k) return null;
  return make.models.find((m) => key(m) === k) ?? null;
}
