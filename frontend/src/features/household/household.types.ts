export type AttachmentTarget =
  | { kind: 'expense'; id: number; viewOnly?: boolean }
  | { kind: 'settlement'; id: number }
