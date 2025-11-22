export interface IEnemyModifier {
  type: number;

  // when type is MULTIPLE_CHAR
  char?: number;
  count?: number;

  // when type is LOOP
  start?: number;
  end?: number;
}
