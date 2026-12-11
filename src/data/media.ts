// Screenshots of the live public sites, keyed by the href in cv.json.
// Kept apart from cv.json so the PDF fingerprint only changes with facts.
export const media: Record<string, { src: string; alt: string }> = {
  'https://bapp.com.co': {
    src: '/images/work/bapp.webp',
    alt: 'Biblioteca Abierta del Proceso de Paz home page with its timeline rail and search',
  },
  'https://trecho.heyanabelle.com': {
    src: '/images/work/trecho.webp',
    alt: 'Trecho website with an illustrated street and a 420 of 2,000 steps counter',
  },
  'https://cerosetenta.uniandes.edu.co': {
    src: '/images/work/cerosetenta.webp',
    alt: 'Cerosetenta home page with illustrated feature stories',
  },
  'https://45sna.com': {
    src: '/images/work/45sna.webp',
    alt: '45SNA home page with colour-blocked artist columns',
  },
  'https://elorigendelanoche.unal.edu.co': {
    src: '/images/work/origen.webp',
    alt: 'El origen de la noche: a harpy eagle against a starry Amazon night sky',
  },
  'https://volcanicas.com': {
    src: '/images/work/volcanicas.webp',
    alt: 'Volcánicas home page with a featured investigation',
  },
  'https://pixel.xx.kg': {
    src: '/images/work/pixel.webp',
    alt: 'Pixel Survivor landing page in green-on-black terminal style',
  },
  'https://acars.pub': {
    src: '/images/work/acars.webp',
    alt: 'ACARS world map with airline routes glowing over the continents',
  },
  'https://tetristwist.heyanabelle.com': {
    src: '/images/work/tetris.webp',
    alt: 'TetrisTwist 3D board',
  },
  'https://snake.heyanabelle.com': {
    src: '/images/work/snake.webp',
    alt: 'Multiplayer Snake arena',
  },
};
