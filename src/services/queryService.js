import { supabase, supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

export const saveQuery = async (queryData) => {
  try {
    // Use admin client to bypass RLS for backend operations
    if (!supabaseAdmin) {
      throw new Error('Service role key not configured. Cannot save queries.');
    }

    const { data, error } = await supabaseAdmin
      .from('queries')
      .insert([queryData])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving query:', error);
    throw new AppError('Failed to save query', 500);
  }
};

export const getUserQueries = async (userId, limit = 10) => {
  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (profileError) throw profileError;

    const { data, error } = await supabase
      .from('queries')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user queries:', error);
    throw new AppError('Failed to fetch query history', 500);
  }
};

export const saveQueryFeedback = async (feedbackData) => {
  try {
    // Use admin client to bypass RLS for backend operations
    if (!supabaseAdmin) {
      throw new Error('Service role key not configured. Cannot save feedback.');
    }

    const { data, error } = await supabaseAdmin
      .from('query_feedback')
      .insert([feedbackData])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving feedback:', error);
    throw new AppError('Failed to save feedback', 500);
  }
};

export default {
  saveQuery,
  getUserQueries,
  saveQueryFeedback
};