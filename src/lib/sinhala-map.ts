export const SINHALA_CITY_MAP: Record<string, string> = {
  'කොළඹ': 'Colombo', kolomba: 'Colombo', colombo: 'Colombo',
  'මහනුවර': 'Kandy', kanduwa: 'Kandy', mahanuwara: 'Kandy', kandy: 'Kandy',
  'ගාල්ල': 'Galle', galu: 'Galle', galle: 'Galle',
  'රත්නපුර': 'Ratnapura', ratnapura: 'Ratnapura',
  'කුරුණෑගල': 'Kurunegala', kurunegala: 'Kurunegala',
  'මාතර': 'Matara', matara: 'Matara',
  'ජාඇල': 'Ja-Ela', 'ja ela': 'Ja-Ela',
  'නිගඹෝ': 'Negombo', negombo: 'Negombo', nigambo: 'Negombo',
  'ත්‍රිකුණාමලය': 'Trincomalee', trinco: 'Trincomalee',
  'යාපනය': 'Jaffna', yapanaya: 'Jaffna', jaffna: 'Jaffna',
  'අනුරාධපුරය': 'Anuradhapura', anuradhapura: 'Anuradhapura',
  'මොරටුව': 'Moratuwa', moratuwa: 'Moratuwa',
  'නුගේගොඩ': 'Nugegoda', nugegoda: 'Nugegoda',
  'කළුතර': 'Kalutara', kalutara: 'Kalutara',
  'ගම්පහ': 'Gampaha', gampaha: 'Gampaha',
  'දෙහිවල': 'Dehiwala', dehiwala: 'Dehiwala',
  'බදුල්ල': 'Badulla', badulla: 'Badulla',
  'හම්බන්තොට': 'Hambantota', hambantota: 'Hambantota',
  'පොළොන්නරුව': 'Polonnaruwa', polonnaruwa: 'Polonnaruwa',
  'වවුනියාව': 'Vavuniya', vavuniya: 'Vavuniya',
  'කිළිනොච්චිය': 'Kilinochchi',
  'මන්නාරම': 'Mannar', mannar: 'Mannar',
  'පුත්තලම': 'Puttalam', puttalam: 'Puttalam',
  'කෑගල්ල': 'Kegalle', kegalle: 'Kegalle',
  'නුවර එළිය': 'Nuwara Eliya', nuwaraeliya: 'Nuwara Eliya',
  'මොණරාගල': 'Monaragala', monaragala: 'Monaragala',
  'අම්පාර': 'Ampara', ampara: 'Ampara',
  'මාතලේ': 'Matale', matale: 'Matale',
  'මුලතිව්': 'Mullaitivu',
  'කිරිඳිවෙල': 'Kirindiwela',
  'දෙල්ගොඩ': 'Delgoda',
  'කඩවත': 'Kadawatha', kadawatha: 'Kadawatha',
  'කොළොන්නාව': 'Kolonnawa',
  'හෝමාගම': 'Homagama', homagama: 'Homagama',
  'පිළියන්දල': 'Piliyandala', piliyandala: 'Piliyandala',
  'පානදුර': 'Panadura', panadura: 'Panadura',
  'බේරුවල': 'Beruwala', beruwala: 'Beruwala',
  'අලුත්ගම': 'Aluthgama', aluthgama: 'Aluthgama',
  'හිකඩුව': 'Hikkaduwa', hikkaduwa: 'Hikkaduwa',
  'ඇඹිලිපිටිය': 'Embilipitiya', embilipitiya: 'Embilipitiya',
  'ඕමාල්පේ': 'Balangoda',
};

export function normalizeCity(input: string): string {
  const trimmed = input.trim();
  if (SINHALA_CITY_MAP[trimmed]) return SINHALA_CITY_MAP[trimmed];
  const lower = trimmed.toLowerCase();
  if (SINHALA_CITY_MAP[lower]) return SINHALA_CITY_MAP[lower];
  return trimmed;
}
