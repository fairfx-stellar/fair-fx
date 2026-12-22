interface PictureLabelProps {
  readonly name: string;
  readonly value: string | null;
  readonly tone: 'text-accent' | 'text-danger' | 'text-ink-2';
  /** The middle of the line it names, or of the name itself where there is no room. */
  readonly y: number;
  /** Whether the value stands over the name, for a label that has another one right under it. */
  readonly over?: boolean;
}

/** What a line of the picture is, and its amount, left of it. */
export function PictureLabel({ name, value, tone, y, over = false }: PictureLabelProps) {
  return (
    <div className={`absolute left-0 flex ${over ? 'flex-col-reverse' : 'flex-col'}`} style={{ top: over ? y - 28 : y - 9 }}>
      <span className={`text-caption leading-[16px] font-medium ${tone}`}>{name}</span>
      {value === null ? null : <span className="leading-[20px] font-medium tabular-nums">{value}</span>}
    </div>
  );
}
