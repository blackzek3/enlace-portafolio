import { DoublyLinkedList } from './linked-list.ts';

export class Queue<T> {
  private readonly list: DoublyLinkedList<T>;

  constructor() {
    this.list = new DoublyLinkedList<T>();
  }

  get size(): number {
    return this.list.size;
  }

  isEmpty(): boolean {
    return this.list.isEmpty();
  }

  enqueue(item: T): void {
    this.list.append(item);
  }

  dequeue(): T | undefined {
    return this.list.popFront();
  }

  peek(): T | undefined {
    return this.list.peekFront();
  }

  clear(): void {
    this.list.clear();
  }

  toArray(): T[] {
    return this.list.toArray();
  }
}