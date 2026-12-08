/** Date de service au Québec, au format AAAA-MM-JJ. */
export function serviceDate(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Toronto' }).format(new Date());
}
