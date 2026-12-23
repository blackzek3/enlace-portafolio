import { DoublyLinkedList } from './linked-list.ts';

export interface HashEntry<V> {
  key: string;
  value: V;
}

const DEFAULT_INITIAL_CAPACITY = 16;
const MAX_LOAD_FACTOR = 0.75;
const HASH_MODULO = 4294967296;

export class HashTable<V> {
  private buckets: Array<DoublyLinkedList<HashEntry<V>>>;
  private itemCount: number;
  private collisionCount: number;
  private rehashCount: number;

  constructor(initialCapacity: number = DEFAULT_INITIAL_CAPACITY) {
    const safeCapacity =
      Number.isInteger(initialCapacity) && initialCapacity >= 4
        ? initialCapacity
        : DEFAULT_INITIAL_CAPACITY;
    this.buckets = this.createBuckets(safeCapacity);
    this.itemCount = 0;
    this.collisionCount = 0;
    this.rehashCount = 0;
  }

  private createBuckets(
    capacity: number
  ): Array<DoublyLinkedList<HashEntry<V>>> {
    const buckets: Array<DoublyLinkedList<HashEntry<V>>> = [];
    for (let i = 0; i < capacity; i += 1) {
      buckets.push(new DoublyLinkedList<HashEntry<V>>());
    }
    return buckets;
  }

  get size(): number {
    return this.itemCount;
  }

  getCapacity(): number {
    return this.buckets.length;
  }

  getLoadFactor(): number {
    return this.itemCount / this.buckets.length;
  }

  getCollisionCount(): number {
    return this.collisionCount;
  }

  getRehashCount(): number {
    return this.rehashCount;
  }

  private hash(key: string, capacity: number = this.buckets.length): number {
    // Variante de djb2 con aritmética exacta de 32 bits (sin operadores bit a bit)
    let value = 5381;
    for (let i = 0; i < key.length; i += 1) {
      value = (value * 33 + key.charCodeAt(i)) % HASH_MODULO;
    }
    return value % capacity;
  }

  private getBucket(index: number): DoublyLinkedList<HashEntry<V>> {
    const bucket = this.buckets[index];
    if (bucket === undefined) {
      throw new Error(`Índice de bucket fuera de rango: ${index}`);
    }
    return bucket;
  }

  private rehash(): void {
    const oldBuckets = this.buckets;
    const newCapacity = oldBuckets.length * 2;
    this.buckets = this.createBuckets(newCapacity);
    this.itemCount = 0;
    this.collisionCount = 0;
    this.rehashCount += 1;

    for (const oldBucket of oldBuckets) {
      for (const entry of oldBucket.toArray()) {
        this.insertInternal(entry.key, entry.value);
      }
    }
  }

  private insertInternal(key: string, value: V): void {
    const index = this.hash(key);
    const bucket = this.getBucket(index);
    const existing = bucket.find((entry) => entry.key === key);

    if (existing !== undefined) {
      existing.value = value;
      return;
    }

    if (!bucket.isEmpty()) {
      this.collisionCount += 1;
    }

    bucket.append({ key, value });
    this.itemCount += 1;
  }

  set(key: string, value: V): void {
    const index = this.hash(key);
    const bucket = this.getBucket(index);
    const existing = bucket.find((entry) => entry.key === key);

    if (existing !== undefined) {
      existing.value = value;
      return;
    }

    if ((this.itemCount + 1) / this.buckets.length > MAX_LOAD_FACTOR) {
      this.rehash();
    }

    this.insertInternal(key, value);
  }

  get(key: string): V | undefined {
    const bucket = this.getBucket(this.hash(key));
    const entry = bucket.find((item) => item.key === key);
    return entry !== undefined ? entry.value : undefined;
  }

  has(key: string): boolean {
    const bucket = this.getBucket(this.hash(key));
    return bucket.find((item) => item.key === key) !== undefined;
  }

  delete(key: string): boolean {
    const bucket = this.getBucket(this.hash(key));
    const removed = bucket.remove((entry) => entry.key === key);
    if (removed) {
      this.itemCount -= 1;
    }
    return removed;
  }

  clear(): void {
    this.buckets = this.createBuckets(DEFAULT_INITIAL_CAPACITY);
    this.itemCount = 0;
    this.collisionCount = 0;
    this.rehashCount = 0;
  }

  entries(): Array<HashEntry<V>> {
    const result: Array<HashEntry<V>> = [];
    for (const bucket of this.buckets) {
      for (const entry of bucket.toArray()) {
        result.push(entry);
      }
    }
    return result;
  }
}