export function normalizeTodoTitle(title: string): string {
  return title.trim().replace(/\s+/g, ' ')
}
