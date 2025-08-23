import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supbase';
import { useUser } from './useAuth';

async function fetchLikesCount(postId: string): Promise<number> {
  const { count, error } = await supabase
    .from('likes')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);
  if (error) throw error;
  return count ?? 0;
}

export function useAddLike() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const currentUserId = user?.id;
  
  return useMutation({
    mutationKey: ['posts', 'like', 'add'],
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('likes').insert({ post_id: postId, user_id: currentUserId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useRemoveLike() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const currentUserId = user?.id;
  
  return useMutation({
    mutationKey: ['posts', 'like', 'remove'],
    mutationFn: async (postId: string) => {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', currentUserId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}


