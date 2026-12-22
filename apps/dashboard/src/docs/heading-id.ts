/** The part of the address that leads to a heading: "When it cannot answer" is "when-it-cannot-answer". */
export function headingId(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
