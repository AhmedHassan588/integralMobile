import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, TextInput, Alert } from 'react-native';
import { Ionicons, AntDesign } from '@expo/vector-icons';
import { Post } from '../lib/types';
import { useAddLike, useRemoveLike } from '../hooks/useLike';
import { useEditPost, useDeletePost } from '../hooks/useMutatePost';
import { handleSupabaseError, showSuccessToast } from '../lib/toast';
import { useUser } from '../hooks/useAuth';

type PostItemProps = {
  post: Post;
  onLikePress?: (postId: string, liked: boolean) => void;
};

function PostItemComponent({ post, onLikePress }: PostItemProps) {
  const initialLiked = post.user_has_liked ?? false;
  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState<number>(post.likes_count ?? 0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  
  const { data: user } = useUser();
  const currentUserId = user?.id;
  
  const addLike = useAddLike();
  const removeLike = useRemoveLike();
  const editPost = useEditPost();
  const deletePost = useDeletePost();

  const isMyPost = post.author_id === currentUserId;

  const handleLikePress = useCallback(async () => {
    const next = !liked;
    // optimistic update
    setLiked(next);
    setLikesCount((c) => (next ? c + 1 : Math.max(0, c - 1)));

    try {
      if (next) {
        await addLike.mutateAsync(post.id);
      } else {
        await removeLike.mutateAsync(post.id);
      }
      if (onLikePress) onLikePress(post.id, next);
    } catch (e) {
      // revert on failure
      setLiked(!next);
      setLikesCount((c) => (!next ? c + 1 : Math.max(0, c - 1)));
      handleSupabaseError(e, 'Unable to update like. Please try again.');
    }
  }, [liked, addLike, removeLike, onLikePress, post.id]);

  const handleEditPress = useCallback(() => {
    setEditContent(post.content);
    setShowEditModal(true);
  }, [post.content]);

  const handleDeletePress = useCallback(() => {
    setShowDeleteModal(true);
  }, []);

  const handleEditSubmit = useCallback(async () => {
    if (editContent.trim() === '') {
      Alert.alert('Error', 'Post content cannot be empty');
      return;
    }

    try {
      await editPost.mutateAsync({ id: post.id, content: editContent.trim() });
      setShowEditModal(false);
      showSuccessToast('Post updated successfully');
    } catch (e) {
      handleSupabaseError(e, 'Failed to update post');
    }
  }, [editContent, post.id, editPost]);

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await deletePost.mutateAsync(post.id);
      setShowDeleteModal(false);
      showSuccessToast('Post deleted successfully');
    } catch (e) {
      handleSupabaseError(e, 'Failed to delete post');
    }
  }, [post.id, deletePost]);

  return (
    <View style={styles.container}>
      {!!post.author?.full_name && (
        <Text style={styles.authorText}>{post.author.full_name}</Text>
      )}
      <Text style={styles.contentText}>{post.content}</Text>
      <View style={styles.footer}>
        <View style={styles.leftActions}>
          <Pressable onPress={handleLikePress} hitSlop={10} style={styles.iconButton}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? '#e91e63' : '#666'} />
          </Pressable>
          <Text style={styles.likesText}>{likesCount}</Text>
        </View>
        
        {isMyPost && (
          <View style={styles.rightActions}>
            <Pressable onPress={handleEditPress} hitSlop={10} style={styles.iconButton}>
              <AntDesign name="edit" size={20} color="#666" />
            </Pressable>
            <Pressable onPress={handleDeletePress} hitSlop={10} style={styles.iconButton}>
              <Ionicons name="trash" size={20} color="#e74c3c" />
            </Pressable>
          </View>
        )}
      </View>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Post</Text>
            <Text style={styles.modalMessage}>Are you sure you want to delete this post? This action cannot be undone.</Text>
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDeleteConfirm}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModalContent}>
            <Text style={styles.modalTitle}>Edit Post</Text>
            <TextInput
              value={editContent}
              onChangeText={setEditContent}
              style={styles.editInput}
              multiline
              maxLength={280}
              placeholder="What's happening?"
            />
            <View style={styles.editModalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleEditSubmit}
                disabled={editPost.isPending}
              >
                <Text style={styles.submitButtonText}>
                  {editPost.isPending ? 'Updating...' : 'Update'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const PostItem = React.memo(PostItemComponent);
export default PostItem;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
  },
  contentText: {
    fontSize: 16,
    color: '#111',
  },
  authorText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 16,
    backgroundColor: '#f7f7f7',
  },
  likesText: {
    marginLeft: 8,
    color: '#444',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    minWidth: 300,
  },
  editModalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    minWidth: 300,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#111',
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  editModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f1f1',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },
  submitButton: {
    backgroundColor: '#111827',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


