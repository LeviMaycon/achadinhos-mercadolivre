import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';
import { parseProductsFromDocument } from '@shared/scraper/product-parser';

function parseFixture(filename: string): Document {
  const html = readFileSync(resolve(__dirname, '../fixtures', filename), 'utf-8');
  const parser = new DOMParser();
  return parser.parseFromString(`<ul>${html}</ul>`, 'text/html');
}

describe('parseProductsFromDocument', () => {
  it('extracts discounted products with required fields', () => {
    const doc = parseFixture('mercadolivre-listing.html');
    const products = parseProductsFromDocument(doc);

    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({
      title: 'Fone Bluetooth Premium',
      price: '149,90',
      precoOriginal: '199,90',
      desconto: '25% OFF',
      link: 'https://produto.mercadolivre.com.br/MLB-123',
      image: 'https://http2.mlstatic.com/D_NQ_NP_123.jpg',
    });
  });

  it('returns empty array when no containers exist', () => {
    const doc = new DOMParser().parseFromString('<div></div>', 'text/html');
    expect(parseProductsFromDocument(doc)).toEqual([]);
  });
});
