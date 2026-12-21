/** What checks an answer and gives it its type: a schema of api-schema. */
export interface AnswerSchema<Answer> {
  parse(data: unknown): Answer;
}

/** The ranges a history is shown over. */
export enum HistoryRange {
  Day = '24h',
  Week = '7d',
  Month = '30d',
}
