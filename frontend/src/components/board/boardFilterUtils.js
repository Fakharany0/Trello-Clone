export const EMPTY_FILTERS = {
  keyword: "",
  members: [],
  labels: [],
  due: [],
  status: "",
};

export function countActiveFilters(filters = EMPTY_FILTERS) {
  let count = 0;
  if (filters.keyword?.trim()) count += 1;
  count += filters.members?.length || 0;
  count += filters.labels?.length || 0;
  count += filters.due?.length || 0;
  if (filters.status) count += 1;
  return count;
}