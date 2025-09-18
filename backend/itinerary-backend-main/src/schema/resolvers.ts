import supabase from '../db/config';

const resolvers = {
  Post: {
    comments: async (parent: any) => {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', parent.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    is_liked: async (parent: any, _: any, context: any) => {
      // Get user_id from context or use a default for backward compatibility
      const user_id = context?.user_id || 'demo_user';
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', parent.id)
        .eq('user_id', user_id)
        .limit(1);
      
      if (error) throw error;
      return (data && data.length > 0);
    },
    is_disliked: async (parent: any, _: any, context: any) => {
      // Get user_id from context or use a default for backward compatibility
      const user_id = context?.user_id || 'demo_user';
      const { data, error } = await supabase
        .from('dislikes')
        .select('id')
        .eq('post_id', parent.id)
        .eq('user_id', user_id)
        .limit(1);
      
      if (error) throw error;
      return (data && data.length > 0);
    }
  },

  Query: {
    posts: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    post: async (_: any, { id }: { id: string }) => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null; // No rows found
        throw error;
      }
      return data;
    }
  },

  Mutation: {
    createPost: async (_: any, { content, tag, country, state, city, budget, user_id }: { 
      content: string; 
      tag?: string; 
      country?: string; 
      state?: string; 
      city?: string; 
      budget?: number; 
      user_id: string;
    }) => {
      const { data, error } = await supabase
        .from('posts')
        .insert({
          content,
          tag: tag || '',
          country: country || '',
          state: state || '',
          city: city || '',
          budget: budget || 0,
          user_id,
          likes_count: 0,
          dislikes_count: 0
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    updatePost: async (_: any, { id, content, tag, country, state, city, budget }: { 
      id: string; 
      content: string; 
      tag?: string; 
      country?: string; 
      state?: string; 
      city?: string; 
      budget?: number; 
    }) => {
      const { data, error } = await supabase
        .from('posts')
        .update({
          content,
          tag: tag || '',
          country: country || '',
          state: state || '',
          city: city || '',
          budget: budget || 0
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null; // No rows found
        throw error;
      }
      return data;
    },

    deletePost: async (_: any, { id }: { id: string }) => {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true; // Supabase doesn't return row count, assume success if no error
    },

    toggleLike: async (_: any, { id, user_id }: { id: string; user_id: string }) => {
      try {
        // Check if like exists
        const { data: likeExists } = await supabase
          .from('likes')
          .select('id')
          .eq('post_id', id)
          .eq('user_id', user_id)
          .limit(1);

        // Check if dislike exists
        const { data: dislikeExists } = await supabase
          .from('dislikes')
          .select('id')
          .eq('post_id', id)
          .eq('user_id', user_id)
          .limit(1);

        if (likeExists && likeExists.length > 0) {
          // Unlike: Remove like and decrement count
          await supabase
            .from('likes')
            .delete()
            .eq('post_id', id)
            .eq('user_id', user_id);

          // Get current likes_count first
          const { data: currentPost } = await supabase
            .from('posts')
            .select('likes_count')
            .eq('id', id)
            .single();

          const { data, error } = await supabase
            .from('posts')
            .update({ likes_count: (currentPost?.likes_count || 0) - 1 })
            .eq('id', id)
            .select()
            .single();

          if (error) throw error;
          return data;
        } else {
          // Like: Add like and increment count
          // If user had disliked this post, remove the dislike first
          if (dislikeExists && dislikeExists.length > 0) {
            await supabase
              .from('dislikes')
              .delete()
              .eq('post_id', id)
              .eq('user_id', user_id);

            // Get current dislikes_count first
            const { data: currentPostForDislike } = await supabase
              .from('posts')
              .select('dislikes_count')
              .eq('id', id)
              .single();

            await supabase
              .from('posts')
              .update({ dislikes_count: (currentPostForDislike?.dislikes_count || 0) - 1 })
              .eq('id', id);
          }
          
          await supabase
            .from('likes')
            .insert({ post_id: id, user_id });

          // Get current likes_count first
          const { data: currentPostForLike } = await supabase
            .from('posts')
            .select('likes_count')
            .eq('id', id)
            .single();

          const { data, error } = await supabase
            .from('posts')
            .update({ likes_count: (currentPostForLike?.likes_count || 0) + 1 })
            .eq('id', id)
            .select()
            .single();

          if (error) throw error;
          return data;
        }
      } catch (error) {
        throw error;
      }
    },

    createComment: async (_: any, { post_id, content, user_id }: { post_id: string; content: string; user_id: string }) => {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          post_id,
          content,
          author: '',
          user_id
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    toggleDislike: async (_: any, { id, user_id }: { id: string; user_id: string }) => {
      try {
        // Check if dislike exists
        const { data: dislikeExists } = await supabase
          .from('dislikes')
          .select('id')
          .eq('post_id', id)
          .eq('user_id', user_id)
          .limit(1);

        // Check if like exists
        const { data: likeExists } = await supabase
          .from('likes')
          .select('id')
          .eq('post_id', id)
          .eq('user_id', user_id)
          .limit(1);

        if (dislikeExists && dislikeExists.length > 0) {
          // Remove dislike and decrement count
          await supabase
            .from('dislikes')
            .delete()
            .eq('post_id', id)
            .eq('user_id', user_id);

          // Get current dislikes_count first
          const { data: currentPost } = await supabase
            .from('posts')
            .select('dislikes_count')
            .eq('id', id)
            .single();

          const { data, error } = await supabase
            .from('posts')
            .update({ dislikes_count: (currentPost?.dislikes_count || 0) - 1 })
            .eq('id', id)
            .select()
            .single();

          if (error) throw error;
          return data;
        } else {
          // Dislike: Add dislike and increment count
          // If user had liked this post, remove the like first
          if (likeExists && likeExists.length > 0) {
            await supabase
              .from('likes')
              .delete()
              .eq('post_id', id)
              .eq('user_id', user_id);

            // Get current likes_count first
            const { data: currentPostForLike } = await supabase
              .from('posts')
              .select('likes_count')
              .eq('id', id)
              .single();

            await supabase
              .from('posts')
              .update({ likes_count: (currentPostForLike?.likes_count || 0) - 1 })
              .eq('id', id);
          }

          await supabase
            .from('dislikes')
            .insert({ post_id: id, user_id });

          // Get current dislikes_count first
          const { data: currentPostForDislike } = await supabase
            .from('posts')
            .select('dislikes_count')
            .eq('id', id)
            .single();

          const { data, error } = await supabase
            .from('posts')
            .update({ dislikes_count: (currentPostForDislike?.dislikes_count || 0) + 1 })
            .eq('id', id)
            .select()
            .single();

          if (error) throw error;
          return data;
        }
      } catch (error) {
        throw error;
      }
    }
  }
};

export default resolvers; 
