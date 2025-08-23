import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supbase';
import { Post } from '../lib/types';
import { useUser } from './useAuth';

export type PostsPage = { items: Post[]; nextCursor: { created_at: string; id: string } | null };

export function usePosts(searchQuery?: string) {
  const { data: user } = useUser();
  const currentUserId = user?.id;
  
  // Only search if query has at least 5 characters
  const shouldSearch = searchQuery && searchQuery.trim().length >= 5;
  const effectiveSearchQuery = shouldSearch ? searchQuery : undefined;

  return useInfiniteQuery<PostsPage>({
    queryKey: ['posts', effectiveSearchQuery],
    queryFn: async ({ pageParam }) => {
      const POSTS_PER_PAGE = 10;
      let postsQuery = supabase
        .from('posts')
        .select(`
          *,
          author:profiles!posts_author_id_fkey(*),
          likes:likes!likes_post_id_fkey(user_id)
        `)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(POSTS_PER_PAGE + 1);

      // Add search filter only if we have a valid search query
      if (effectiveSearchQuery && effectiveSearchQuery.trim()) {
        postsQuery = postsQuery.ilike('content', `%${effectiveSearchQuery.trim()}%`);
      }

      if (pageParam) {
        const cursor = pageParam as { created_at: string; id: string };
        // Keyset pagination to handle identical timestamps
        postsQuery = postsQuery.or(
          `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
        );
      }

      const { data, error } = await postsQuery;
      console.log("DATA : ", data);
      if (error) throw error;

      const rows = data ?? [];

      const pageRows = rows.slice(0, POSTS_PER_PAGE);
      const items: Post[] = pageRows.map((row: any) => {
        const likesArray: Array<{ user_id: string }> = row.likes ?? [];
        const likes_count = Array.isArray(likesArray) ? likesArray.length : 0;

        // Compute user_has_liked strictly from likes array
        const user_has_liked = Array.isArray(likesArray)
          ? likesArray.some((l) => l.user_id === currentUserId)
          : false;

        return {
          id: row.id,
          author_id: row.author_id,
          content: row.content ?? '',
          created_at: row.created_at,
          updated_at: row.updated_at ?? row.created_at,
          author: row.author ?? undefined,
          likes_count,
          user_has_liked,
        } as Post;
      });

      const hasMore = rows.length > POSTS_PER_PAGE;
      const last = pageRows[pageRows.length - 1];
      const nextCursor = hasMore && last
        ? { created_at: last.created_at as string, id: last.id as string }
        : null;
      return { items, nextCursor };
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: 1,
  });
}


