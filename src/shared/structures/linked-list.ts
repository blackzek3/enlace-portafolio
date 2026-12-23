export class DoublyNode<T> {
  value: T;
  prev: DoublyNode<T> | null;
  next: DoublyNode<T> | null;

  constructor(value: T) {
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null;
  private tail: DoublyNode<T> | null;
  private count: number;

  constructor() {
    this.head = null;
    this.tail = null;
    this.count = 0;
  }

  get size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  peekFront(): T | undefined {
    return this.head ? this.head.value : undefined;
  }

  peekBack(): T | undefined {
    return this.tail ? this.tail.value : undefined;
  }

  append(value: T): DoublyNode<T> {
    const node = new DoublyNode<T>(value);
    if (this.tail === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.count += 1;
    return node;
  }

  prepend(value: T): DoublyNode<T> {
    const node = new DoublyNode<T>(value);
    if (this.head === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.count += 1;
    return node;
  }

  popFront(): T | undefined {
    if (this.head === null) {
      return undefined;
    }
    const removed = this.head;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
    } else {
      this.head = removed.next;
      if (this.head !== null) {
        this.head.prev = null;
      }
    }
    removed.next = null;
    removed.prev = null;
    this.count -= 1;
    return removed.value;
  }

  popBack(): T | undefined {
    if (this.tail === null) {
      return undefined;
    }
    const removed = this.tail;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
    } else {
      this.tail = removed.prev;
      if (this.tail !== null) {
        this.tail.next = null;
      }
    }
    removed.next = null;
    removed.prev = null;
    this.count -= 1;
    return removed.value;
  }

  findNode(predicate: (value: T) => boolean): DoublyNode<T> | null {
    let current = this.head;
    while (current !== null) {
      if (predicate(current.value)) {
        return current;
      }
      current = current.next;
    }
    return null;
  }

  find(predicate: (value: T) => boolean): T | undefined {
    const node = this.findNode(predicate);
    return node ? node.value : undefined;
  }

  removeNode(node: DoublyNode<T>): T {
    if (node.prev !== null) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next !== null) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }

    node.prev = null;
    node.next = null;
    this.count -= 1;
    return node.value;
  }

  remove(predicate: (value: T) => boolean): boolean {
    const node = this.findNode(predicate);
    if (node === null) {
      return false;
    }
    this.removeNode(node);
    return true;
  }

  clear(): void {
    this.head = null;
    this.tail = null;
    this.count = 0;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }

  toArrayReverse(): T[] {
    const result: T[] = [];
    let current = this.tail;
    while (current !== null) {
      result.push(current.value);
      current = current.prev;
    }
    return result;
  }
}