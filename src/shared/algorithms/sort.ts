// Algoritmos de ordenamiento (Unidad 2 · épica E4).
// Todos reciben una función de comparación, igual que Array.prototype.sort:
//   compare(a, b) < 0  → a va antes que b
//   compare(a, b) > 0  → b va antes que a
//   compare(a, b) = 0  → da igual
// Y todos devuelven un arreglo NUEVO: no modifican el original.

export type Compare<T> = (a: T, b: T) => number;

/**
 * EJEMPLO RESUELTO · Burbuja. O(n²). Sirve como línea base en el benchmark (H4.3).
 * Recorre el arreglo intercambiando vecinos desordenados; si en una pasada no hubo
 * intercambios, ya está ordenado y se detiene antes.
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

/** Historia H4.1 · Mergesort. O(n log n) y estable. Escríbelo a mano. */
function swap<T>(items: T[], i: number, j: number): void {
  const a = items.at(i);
  const b = items.at(j);
  if (a === undefined || b === undefined) {
    return;
  }
  items[i] = b;
  items[j] = a;
}

/** Historia H4.1 · Mergesort. O(n log n) y estable. */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);

  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    const leftItem = left.at(i);
    const rightItem = right.at(j);
    if (leftItem === undefined || rightItem === undefined) {
      break;
    }
    if (compare(leftItem, rightItem) <= 0) {
      result.push(leftItem);
      i += 1;
    } else {
      result.push(rightItem);
      j += 1;
    }
  }

  while (i < left.length) {
    const leftItem = left.at(i);
    if (leftItem !== undefined) {
      result.push(leftItem);
    }
    i += 1;
  }

  while (j < right.length) {
    const rightItem = right.at(j);
    if (rightItem !== undefined) {
      result.push(rightItem);
    }
    j += 1;
  }

  return result;
}

/** Historia H4.1 · Quicksort. O(n log n) en promedio. */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  if (result.length <= 1) {
    return result;
  }

  const stack: Array<[number, number]> = [[0, result.length - 1]];

  while (stack.length > 0) {
    const range = stack.pop();
    if (range === undefined) {
      continue;
    }
    const [low, high] = range;
    if (low >= high) {
      continue;
    }

    const mid = low + Math.floor((high - low) / 2);
    const valLow = result.at(low);
    const valMid = result.at(mid);
    const valHigh = result.at(high);
    if (valLow === undefined || valMid === undefined || valHigh === undefined) {
      continue;
    }

    // Mediana de tres para evitar O(n^2) con arreglos ya ordenados
    if (compare(valMid, valLow) < 0) {
      swap(result, low, mid);
    }
    const curLow = result.at(low);
    const curHigh = result.at(high);
    if (
      curLow !== undefined &&
      curHigh !== undefined &&
      compare(curHigh, curLow) < 0
    ) {
      swap(result, low, high);
    }
    const newMid = result.at(mid);
    const newHigh = result.at(high);
    if (
      newMid !== undefined &&
      newHigh !== undefined &&
      compare(newMid, newHigh) < 0
    ) {
      swap(result, mid, high);
    }

    const pivot = result.at(high);
    if (pivot === undefined) {
      continue;
    }

    // Partición de tres vías
    let lt = low;
    let i = low;
    let gt = high;

    while (i <= gt) {
      const current = result.at(i);
      if (current === undefined) {
        i += 1;
        continue;
      }
      const cmp = compare(current, pivot);
      if (cmp < 0) {
        swap(result, lt, i);
        lt += 1;
        i += 1;
      } else if (cmp > 0) {
        swap(result, i, gt);
        gt -= 1;
      } else {
        i += 1;
      }
    }

    const leftSize = lt - 1 - low;
    const rightSize = high - (gt + 1);
    if (leftSize > rightSize) {
      if (low < lt - 1) {
        stack.push([low, lt - 1]);
      }
      if (gt + 1 < high) {
        stack.push([gt + 1, high]);
      }
    } else {
      if (gt + 1 < high) {
        stack.push([gt + 1, high]);
      }
      if (low < lt - 1) {
        stack.push([low, lt - 1]);
      }
    }
  }

  return result;
}

export function binarySearch<T>(
  sortedItems: readonly T[],
  target: T,
  compare: (a: T, b: T) => number
): number {
  let low = 0;
  let high = sortedItems.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const current = sortedItems.at(mid);
    if (current === undefined) {
      return -1;
    }

    const cmp = compare(current, target);
    if (cmp === 0) {
      return mid;
    }
    if (cmp < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}