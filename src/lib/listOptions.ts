export type Filter = 'all' | 'open' | 'late' | 'favorites'
export type Sort = 'name' | 'distance' | 'crowd'

export interface ListOptions {
  query: string
  filter: Filter
  sort: Sort
}

export const DEFAULT_LIST_OPTIONS: ListOptions = { query: '', filter: 'all', sort: 'name' }
