import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GarmentIllustration } from '../src/App';
import type { WardrobeItem } from '../src/matchfit-core';

const item = (category: WardrobeItem['category'], image: string): WardrobeItem => ({
  id: 1,
  name: 'Test garment',
  category,
  color: 'Test colour',
  hex: '#9ec6d4',
  style: 'Test style',
  image,
});

describe('illustrated garment SVG rendering', () => {
  it.each([
    ['top', item('Tops', 'shirt-blue')],
    ['outerwear', item('Outerwear', 'jacket-charcoal')],
    ['bottoms', item('Bottoms', 'pants-sand')],
    ['shoes', item('Shoes', 'shoes-brown')],
  ])('renders a structured SVG for %s', (_name, garment) => {
    const markup = renderToStaticMarkup(<GarmentIllustration item={garment} />);
    expect(markup).toContain('<svg');
    expect(markup).toContain('class="garment-illustration');
    expect(markup).toContain('viewBox="0 0 ');
    expect(markup).toContain('fill="var(--fabric)"');
    expect(markup).toContain('stroke="rgba(38, 39, 35, .52)"');
    expect((markup.match(/<path/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  it('uses the dedicated shoe illustration treatment', () => {
    const markup = renderToStaticMarkup(<GarmentIllustration item={item('Shoes', 'shoes-white')} />);
    expect(markup).toContain('shoe-illustration');
    expect(markup).toContain('M29 116h183');
  });

  it.each([
    ['kurta', item('Tops', 'kurta-indigo'), 'kurta-illustration'],
    ['Nehru jacket', item('Outerwear', 'nehru-saffron'), 'nehru-illustration'],
    ['sari', item('Accessories', 'sari-rose'), 'sari-illustration'],
    ['dupatta', item('Accessories', 'dupatta-marigold'), 'dupatta-illustration'],
    ['dhoti', item('Bottoms', 'dhoti-ivory'), 'dhoti-illustration'],
    ['sherwani', item('Outerwear', 'sherwani-maroon'), 'sherwani-illustration'],
    ['lehenga', item('Bottoms', 'lehenga-rose'), 'lehenga-illustration'],
    ['jutti', item('Shoes', 'jutti-tan'), 'jutti-illustration'],
  ])('renders a dedicated Indian %s silhouette', (_name, garment, className) => {
    const markup = renderToStaticMarkup(<GarmentIllustration item={garment} />);
    expect(markup).toContain(`indian-illustration ${className}`);
    expect(markup).toContain('fill="var(--fabric)"');
    expect(markup).toContain('stroke="rgba(38, 39, 35, .52)"');
    expect((markup.match(/<path/g) || []).length).toBeGreaterThanOrEqual(2);
  });
});
