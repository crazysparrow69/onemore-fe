export interface NewPostSearch {
  workoutId?: string;
}

export interface CommentsSearch {
  compose?: boolean;
}

export function validateNewPostSearch(
  search: Record<string, unknown>,
): NewPostSearch {
  return typeof search.workoutId === 'string' && search.workoutId !== ''
    ? { workoutId: search.workoutId }
    : {};
}

export function validateCommentsSearch(
  search: Record<string, unknown>,
): CommentsSearch {
  return search.compose === true ? { compose: true } : {};
}
