export type Filter = 'all' | 'open' | 'late' | 'favorites'
/** `smart`: open rooms first (least crowded first), then those that reopen soonest. */
export type Sort = 'smart' | 'name' | 'distance' | 'crowd'

export interface ListOptions {
  query: string
  filter: Filter
  sort: Sort
}

export const DEFAULT_LIST_OPTIONS: ListOptions = { query: '', filter: 'all', sort: 'smart' }
