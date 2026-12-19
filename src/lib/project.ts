export const repository = 'https://github.com/Kokeeu/SiwoCut';
export const shots = [
  { id: 'ruri', name: 'Ruri Dragon', alt: 'Rostro de Ruri con ojos azules entre destellos blancos' },
  { id: 'mosaico', name: 'Mosaico musical', alt: 'Mosaico de portadas de canciones de Ado en tonos azules' },
  { id: 'estrella', name: 'Estrella', alt: 'Un ojo en trama de puntos con una estrella azul y el texto Do you read me?' },
  { id: 'burbujas', name: 'Burbujas', alt: 'Retrato en tonos azules con burbujas sobre el rostro' },
] as const;
export const clips = [
  { shot: 1, seconds: 4 },
  { shot: 0, seconds: 12 },
  { shot: 2, seconds: 4 },
  { shot: 3, seconds: 4 },
];
export const duration = clips.reduce((end, clip) => end + clip.seconds, 0);
