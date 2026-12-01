export const endingIds = ['pioneer','merchant','echo'] as const;
export type EndingId = (typeof endingIds)[number];
export interface EndingDefinition {
  readonly id: EndingId;
  readonly title: string;
  readonly description: string;
  readonly epilogue: string;
  readonly quest?: string;
  readonly hidden?: true;
}
