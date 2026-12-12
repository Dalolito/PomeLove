import { describe, expect, it } from 'vitest';
import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import { FAQ_ITEM_KEYS, listFaqItems } from '@/features/faq/faq-items';

// confirmed by the owner: the answers must not change by a single character
const CONFIRMED_ANSWERS_ES = [
  'Sí, hacemos envíos a toda Colombia y a más de 14 países por vía aérea. Trabajamos con mensajeros internacionales especializados en mascotas (en cabina con acompañante o transporte especializado), cumpliendo todos los requerimientos de cada país.',
  'Todos los cachorros se entregan con mínimo 2 vacunas y desparasitación al día. Si tienen más edad, se entregan con las vacunas y desparasitantes correspondientes. Además, se puede entregar con certificado médico veterinario.',
  'Sí, disponemos de cachorros con pedigrí FCI o AKC (estamos registrados en el Club Canino Colombiano ante la ACCC) y también opciones sin registro.',
  'Sí, ofrecemos garantía contra enfermedades virales durante los primeros 7 días y la opción de entregar certificado médico veterinario.',
  'En caso de que el cachorro no esté de entrega inmediata, se reserva con un anticipo del 30% del valor del cachorro.',
  'A partir del mes y medio de edad (una vez tenga mínimo 2 vacunas).',
  'La línea coreana se caracteriza por rasgos más marcados tipo "osito" (hocico más corto y ancho, orejas pequeñas y redondeadas, cuerpo más compacto), además de tener más capas de pelo y un manto mucho más desarrollado y abundante que el común. También manejamos línea rusa, siempre con padres importados en colores merle, chocolate y todas sus derivaciones.',
  'Nuestros cachorros crecen libres en un espacio amplio con patio y un parque de juegos de grama artificial donde conviven y socializan. Además, siempre puedes verlos por videollamada o venir en persona para conocerlos.',
];

describe('listFaqItems', () => {
  it('returns the confirmed Spanish answers in the page order', () => {
    expect(listFaqItems(es).map(item => item.answer)).toEqual(
      CONFIRMED_ANSWERS_ES
    );
  });

  it('returns a question and an answer for every item in both locales', () => {
    for (const dict of [es, en]) {
      const items = listFaqItems(dict);
      expect(items).toHaveLength(8);
      for (const item of items) {
        expect(item.question.trim()).not.toBe('');
        expect(item.answer.trim()).not.toBe('');
      }
    }
  });

  it('lists every dictionary item exactly once', () => {
    expect([...FAQ_ITEM_KEYS].sort()).toEqual(Object.keys(es.faq.items).sort());
    expect(new Set(FAQ_ITEM_KEYS).size).toBe(FAQ_ITEM_KEYS.length);
  });
});
