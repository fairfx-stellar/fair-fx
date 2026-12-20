/** RFC 4180 ends every line, the last one included, with CRLF. */
export const CSV_LINE_END = '\r\n';

/** A field holding one of these is quoted, and a quote inside it doubled (RFC 4180 §2). */
export const CSV_SPECIAL_CHARACTERS = /[",\r\n]/;
