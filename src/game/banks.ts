export interface Bank {
  id: string
  name: string
  tags: string[]
  questions: string[]
}

export async function loadBanks(): Promise<Bank[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}questions/index.json`)
  if (!res.ok) throw new Error(`題庫載入失敗（${res.status}）`)
  const data = (await res.json()) as { banks: Bank[] }
  return data.banks
}

export function allTags(banks: Bank[]): string[] {
  return [...new Set(banks.flatMap((b) => b.tags))]
}

/** 符合任一標籤即保留；沒有選標籤時回傳全部 */
export function filterByTags(banks: Bank[], tags: string[]): Bank[] {
  return tags.length ? banks.filter((b) => b.tags.some((t) => tags.includes(t))) : banks
}

export function mergeQuestions(banks: Bank[], ids: string[]): string[] {
  return [...new Set(banks.filter((b) => ids.includes(b.id)).flatMap((b) => b.questions))]
}

export function shuffle<T>(list: T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
