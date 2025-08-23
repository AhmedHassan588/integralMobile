import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supbase';
import { Post } from '../lib/types';
import { useUser } from './useAuth';

type UpsertPayload = {
  id?: string;
  content: string;
};

export function useCreatePost() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  
  return useMutation({
    mutationKey: ['posts', 'create'],
    mutationFn: async (payload: UpsertPayload) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      
      const { data, error } = await supabase
        .from('posts')
        .insert({
          content: payload.content,
          author_id: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Post;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useEditPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['posts', 'edit'],
    mutationFn: async (payload: UpsertPayload & { id: string }) => {
      const { data, error } = await supabase
        .from('posts')
        .update({ content: payload.content })
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Post;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['posts', 'delete'],
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', id);
      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}


