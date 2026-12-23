// Pruebas de ordenamiento y búsqueda.
// Las marcadas con `it.todo` son tuyas: cuando implementes el algoritmo, cambia
// `it.todo('…')` por `it('…', () => { … })` y escribe la prueba.
import { describe, expect, it } from 'vitest';
import {
  binarySearch,
  bubbleSort,
  mergeSort,
  quickSort,
} from '../../src/shared/algorithms/sort.ts';
const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [{ name: 'Ana', age: 30 }, { name: 'Luis', age: 21 }];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual(['Luis', 'Ana']);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    const original = [5, 3, 8, 1, 9, 2];
    expect(mergeSort(original, byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
    expect(original).toEqual([5, 3, 8, 1, 9, 2]);
    expect(mergeSort([], byNumber)).toEqual([]);
    expect(mergeSort([7], byNumber)).toEqual([7]);
    expect(mergeSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const items = [
      { key: 2, label: 'a' },
      { key: 1, label: 'b' },
      { key: 2, label: 'c' },
      { key: 1, label: 'd' },
      { key: 2, label: 'e' },
    ];
    const sorted = mergeSort(items, (a, b) => a.key - b.key);
    expect(sorted.map((item) => item.label)).toEqual(['b', 'd', 'a', 'c', 'e']);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    let seed = 42;
    const random = Array.from({ length: 10_000 }, () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return (seed % 20_000) - 10_000;
    });
    const expected = [...random].sort(byNumber);
    expect(mergeSort(random, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    const original = [5, 3, 8, 1, 9, 2];
    expect(quickSort(original, byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
    expect(original).toEqual([5, 3, 8, 1, 9, 2]);
    expect(quickSort([], byNumber)).toEqual([]);
    expect(quickSort([7], byNumber)).toEqual([7]);
    expect(quickSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    const sorted = Array.from({ length: 10_000 }, (_, i) => i);
    const start = performance.now();
    const result = quickSort(sorted, byNumber);
    const elapsedMs = performance.now() - start;

    expect(result).toEqual(sorted);
    expect(elapsedMs).toBeLessThan(1000);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    const sorted = [1, 3, 5, 7, 9, 11, 13];
    expect(binarySearch(sorted, 1, byNumber)).toBe(0);
    expect(binarySearch(sorted, 7, byNumber)).toBe(3);
    expect(binarySearch(sorted, 13, byNumber)).toBe(6);
    expect(binarySearch([42], 42, byNumber)).toBe(0);
  });

  it('devuelve -1 si el elemento no está', () => {
    const sorted = [1, 3, 5, 7, 9, 11, 13];
    expect(binarySearch([], 5, byNumber)).toBe(-1);
    expect(binarySearch(sorted, 0, byNumber)).toBe(-1);
    expect(binarySearch(sorted, 6, byNumber)).toBe(-1);
    expect(binarySearch(sorted, 99, byNumber)).toBe(-1);
  });
});
