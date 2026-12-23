import { describe, expect, it } from 'vitest';
import { Stack, UndoRedoManager } from '../../src/shared/structures/stack.ts';

describe('Stack (LIFO)', () => {
  it('inicia vacía y devuelve undefined al hacer pop o peek', () => {
    const stack = new Stack<string>();
    expect(stack.isEmpty()).toBe(true);
    expect(stack.size).toBe(0);
    expect(stack.peek()).toBeUndefined();
    expect(stack.pop()).toBeUndefined();
  });

  it('apila y desapila respetando orden LIFO', () => {
    const stack = new Stack<number>();
    stack.push(10);
    stack.push(20);
    stack.push(30);

    expect(stack.size).toBe(3);
    expect(stack.peek()).toBe(30);
    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.toArray()).toEqual([10]);
    expect(stack.pop()).toBe(10);
    expect(stack.isEmpty()).toBe(true);
  });

  it('limpia todos los elementos con clear()', () => {
    const stack = new Stack<string>();
    stack.push('a');
    stack.push('b');
    stack.clear();
    expect(stack.size).toBe(0);
    expect(stack.isEmpty()).toBe(true);
  });
});

describe('UndoRedoManager (Ctrl+Z / Ctrl+Y)', () => {
  it('deshace y rehace acciones manteniendo conteo exacto', () => {
    const history = new UndoRedoManager<string>();
    history.record({ label: 'edit-1', before: 'v0', after: 'v1' });
    history.record({ label: 'edit-2', before: 'v1', after: 'v2' });

    expect(history.undoCount).toBe(2);
    expect(history.redoCount).toBe(0);

    const undone1 = history.undo();
    expect(undone1?.before).toBe('v1');
    expect(history.redoCount).toBe(1);

    const undone2 = history.undo();
    expect(undone2?.before).toBe('v0');
    expect(history.canUndo()).toBe(false);
    expect(history.undo()).toBeUndefined();

    const redone1 = history.redo();
    expect(redone1?.after).toBe('v1');
    expect(history.undoCount).toBe(1);
    expect(history.redoCount).toBe(1);
  });

  it('descarta la pila de rehacer cuando se registra una acción nueva', () => {
    const history = new UndoRedoManager<number>();
    history.record({ label: 'a1', before: 0, after: 1 });
    history.record({ label: 'a2', before: 1, after: 2 });

    history.undo();
    expect(history.canRedo()).toBe(true);

    history.record({ label: 'a3', before: 1, after: 99 });
    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBeUndefined();
    expect(history.undoCount).toBe(2);
  });
});