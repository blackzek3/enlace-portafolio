export class Stack<T> {
  private readonly items: T[];

  constructor() {
    this.items = [];
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }
    return this.items[this.items.length - 1];
  }

  clear(): void {
    this.items.length = 0;
  }

  toArray(): T[] {
    return [...this.items];
  }
}

export interface HistoryAction<T> {
  label: string;
  before: T;
  after: T;
}

export class UndoRedoManager<T> {
  private readonly undoStack: Stack<HistoryAction<T>>;
  private readonly redoStack: Stack<HistoryAction<T>>;

  constructor() {
    this.undoStack = new Stack<HistoryAction<T>>();
    this.redoStack = new Stack<HistoryAction<T>>();
  }

  get undoCount(): number {
    return this.undoStack.size;
  }

  get redoCount(): number {
    return this.redoStack.size;
  }

  canUndo(): boolean {
    return !this.undoStack.isEmpty();
  }

  canRedo(): boolean {
    return !this.redoStack.isEmpty();
  }

  record(action: HistoryAction<T>): void {
    this.undoStack.push(action);
    this.redoStack.clear();
  }

  undo(): HistoryAction<T> | undefined {
    const action = this.undoStack.pop();
    if (action === undefined) {
      return undefined;
    }
    this.redoStack.push(action);
    return action;
  }

  redo(): HistoryAction<T> | undefined {
    const action = this.redoStack.pop();
    if (action === undefined) {
      return undefined;
    }
    this.undoStack.push(action);
    return action;
  }

  clear(): void {
    this.undoStack.clear();
    this.redoStack.clear();
  }
}