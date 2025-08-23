export interface Profile {
  id: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
}

export interface Post {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: Profile;
  likes_count: number;
  user_has_liked: boolean;
}

export type ComposePostInput = {
  text: string;
};
