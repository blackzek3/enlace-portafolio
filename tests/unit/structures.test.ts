import { describe, expect, it } from 'vitest';
import { HashTable } from '../../src/shared/structures/hash-table.ts';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('maneja lista vacía y operaciones básicas de inserción/extracción', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.isEmpty()).toBe(true);
    expect(list.popFront()).toBeUndefined();
    expect(list.popBack()).toBeUndefined();

    list.append('b');
    list.prepend('a');
    list.append('c');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['a', 'b', 'c']);
    expect(list.toArrayReverse()).toEqual(['c', 'b', 'a']);
    expect(list.peekFront()).toBe('a');
    expect(list.peekBack()).toBe('c');

    expect(list.popFront()).toBe('a');
    expect(list.popBack()).toBe('c');
    expect(list.toArray()).toEqual(['b']);
    expect(list.popFront()).toBe('b');
    expect(list.isEmpty()).toBe(true);
  });

  it('elimina cabeza, medio, cola y único nodo manteniendo enlaces prev/next', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    list.append(4);

    expect(list.remove((n) => n === 99)).toBe(false);
    expect(list.remove((n) => n === 2)).toBe(true);
    expect(list.toArray()).toEqual([1, 3, 4]);
    expect(list.toArrayReverse()).toEqual([4, 3, 1]);

    expect(list.remove((n) => n === 1)).toBe(true);
    expect(list.remove((n) => n === 4)).toBe(true);
    expect(list.remove((n) => n === 3)).toBe(true);
    expect(list.size).toBe(0);
    expect(list.toArrayReverse()).toEqual([]);
  });

  it('encuentra elementos por predicado', () => {
    const list = new DoublyLinkedList<{ id: number; name: string }>();
    list.append({ id: 1, name: 'Uno' });
    list.append({ id: 2, name: 'Dos' });
    expect(list.find((item) => item.id === 2)?.name).toBe('Dos');
    expect(list.find((item) => item.id === 99)).toBeUndefined();
  });
});

describe('Queue FIFO (H3.3)', () => {
  it('procesa elementos en orden estricto de llegada', () => {
    const queue = new Queue<string>();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.peek()).toBeUndefined();

    queue.enqueue('turno-1');
    queue.enqueue('turno-2');
    queue.enqueue('turno-3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('turno-1');
    expect(queue.dequeue()).toBe('turno-1');
    queue.enqueue('turno-4');
    expect(queue.toArray()).toEqual(['turno-2', 'turno-3', 'turno-4']);
    expect(queue.dequeue()).toBe('turno-2');
    expect(queue.dequeue()).toBe('turno-3');
    expect(queue.dequeue()).toBe('turno-4');
    expect(queue.isEmpty()).toBe(true);
  });
});

describe('HashTable propia con colisiones (H3.4)', () => {
  it('guarda, sobrescribe, consulta y elimina claves (incluyendo valores falsy)', () => {
    const table = new HashTable<number>(8);
    table.set('cero', 0);
    table.set('uno', 1);
    table.set('uno', 11);

    expect(table.size).toBe(2);
    expect(table.has('cero')).toBe(true);
    expect(table.get('cero')).toBe(0);
    expect(table.get('uno')).toBe(11);
    expect(table.delete('cero')).toBe(true);
    expect(table.delete('no-existe')).toBe(false);
    expect(table.get('cero')).toBeUndefined();
    expect(table.size).toBe(1);
  });

  it('inserta, consulta, actualiza y elimina 10.000 registros manejando colisiones y rehashing', () => {
    const total = 10_000;
    const table = new HashTable<{ id: number; slug: string }>(16);

    for (let i = 0; i < total; i += 1) {
      const slug = `proyecto-${i}`;
      table.set(slug, { id: i, slug });
    }

    expect(table.size).toBe(total);
    expect(table.getRehashCount()).toBeGreaterThan(0);
    expect(table.getCollisionCount()).toBeGreaterThan(0);
    expect(table.getLoadFactor()).toBeLessThanOrEqual(0.75);

    for (let i = 0; i < total; i += 1) {
      const slug = `proyecto-${i}`;
      expect(table.get(slug)).toEqual({ id: i, slug });
    }

    // Sobrescribir sin duplicar size
    for (let i = 0; i < 500; i += 1) {
      const slug = `proyecto-${i}`;
      table.set(slug, { id: i + total, slug });
    }
    expect(table.size).toBe(total);
    expect(table.get('proyecto-42')?.id).toBe(42 + total);

    // Eliminar lote
    for (let i = 0; i < 1_000; i += 1) {
      expect(table.delete(`proyecto-${i}`)).toBe(true);
    }
    expect(table.size).toBe(total - 1_000);
    expect(table.get('proyecto-0')).toBeUndefined();
    expect(table.get('proyecto-9999')?.id).toBe(9_999);
  });
});