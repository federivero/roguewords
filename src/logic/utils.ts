export function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max + 1 - min)) + min;
}

export function isAlphabetKey(key: string) {
  return /^[a-z]$/.test(key);
}

export function range(start: number, end: number, step: number = 1): number[] {
  // Handle cases where start > end for a descending range
  if (start > end && step > 0) {
    step = -step; // Reverse the step for descending order
  } else if (start < end && step < 0) {
    // If start < end and step is negative, it won't reach the end
    return [];
  }

  const length = Math.floor(Math.abs((end - start) / step)) + 1;

  return Array.from({ length }, (_, index) => start + index * step);
}

export function shuffle(array: unknown[]) {
  let currentIndex = array.length;

  // While there remain elements to shuffle...
  while (currentIndex != 0) {
    // Pick a remaining element...
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
}
