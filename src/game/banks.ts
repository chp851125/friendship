export interface Bank {
  id: string
  name: string
  tags: string[]
  defaultOn: boolean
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

const CATEGORIES = ['通用', '動漫', '遊戲', '其他']

/** 第一個標籤就是分類；固定分類排前面，沒有標籤的歸到「其他」 */
export function groupByCategory(banks: Bank[]): { category: string; banks: Bank[] }[] {
  const of = (b: Bank) => b.tags[0] ?? '其他'
  return [...new Set([...CATEGORIES, ...banks.map(of)])]
    .map((category) => ({ category, banks: banks.filter((b) => of(b) === category) }))
    .filter((group) => group.banks.length)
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
