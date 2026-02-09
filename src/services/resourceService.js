import { supabase } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

// Storage bucket name for learning resources
const STORAGE_BUCKET = 'abyss';

/**
 * Resolves the resource URL with priority:
 * 1. storage_path -> get public URL from Supabase Storage (or use if already a full URL)
 * 2. file_url -> use direct URL
 * 3. mock data -> fallback URL
 */
export const getResourceUrl = (resource) => {
  // Priority 1: Check if storage_path exists
  if (resource.storage_path) {
    // Check if storage_path is already a full URL (signed URL or public URL)
    if (resource.storage_path.startsWith('http://') || resource.storage_path.startsWith('https://')) {
      // It's already a full URL, return it directly
      return resource.storage_path;
    }

    // storage_path is just a path, get public URL from Supabase Storage
    try {
      const result = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(resource.storage_path);
      
      // Supabase getPublicUrl returns { data: { publicUrl: string } }
      if (result?.data?.publicUrl) {
        return result.data.publicUrl;
      }
    } catch (error) {
      console.warn(`Failed to get storage URL for path: ${resource.storage_path}`, error);
    }
  }

  // Priority 2: Use file_url if available
  if (resource.file_url) {
    return resource.file_url;
  }

  // Priority 3: Fallback to mock data URL
  // Generate a mock URL based on resource type and title
  const mockUrl = `https://example.com/sample-resources/${resource.type}/${resource.id || 'default'}.${resource.type === 'video' ? 'mp4' : resource.type === 'ppt' ? 'pptx' : 'pdf'}`;
  return mockUrl;
};

export const searchResources = async (queryText) => {
  try {
    const searchTerm = queryText.toLowerCase().trim();
    const keywords = searchTerm.split(' ').filter(word => word.length > 2);
    console.log(keywords);
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('is_public', true)
      .or(
        keywords.map(keyword => 
          `title.ilike.%${keyword}%,description.ilike.%${keyword}%,topic.ilike.%${keyword}%`
        ).join(',')
      )
      .order('created_at', { ascending: false })
      .limit(10);
  console.log(data);
    if (error) throw error;

    // Score and sort results by relevance
    const scoredResults = data.map(resource => {
      let score = 0;
      const lowerTitle = resource.title.toLowerCase();
      const lowerDesc = (resource.description || '').toLowerCase();
      const lowerTopic = resource.topic.toLowerCase();
      
      // Exact topic match gets highest score
      if (lowerTopic === searchTerm) score += 10;
      
      // Title matches
      keywords.forEach(keyword => {
        if (lowerTitle.includes(keyword)) score += 5;
        if (lowerDesc.includes(keyword)) score += 2;
        if (lowerTopic.includes(keyword)) score += 3;
      });
      
      // Tag matches
      if (resource.tags) {
        resource.tags.forEach(tag => {
          if (tag.toLowerCase().includes(searchTerm)) score += 4;
          keywords.forEach(keyword => {
            if (tag.toLowerCase().includes(keyword)) score += 2;
          });
        });
      }
      
      return { ...resource, relevance_score: score };
    });

    // Sort by relevance score
    scoredResults.sort((a, b) => b.relevance_score - a.relevance_score);

    return scoredResults;
  } catch (error) {
    console.error('Error searching resources:', error);
    throw new AppError('Failed to search resources', 500);
  }
};


export const getResourceById = async (resourceId) => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('id', resourceId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching resource:', error);
    throw new AppError('Resource not found', 404);
  }
};

export const incrementResourceViews = async (resourceId) => {
  try {
    const { error } = await supabase.rpc('increment_resource_views', {
      resource_id: resourceId
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error incrementing views:', error);
  }
};

export const getAllResources = async (filters = {}) => {
  try {
    let query = supabase
      .from('resources')
      .select('*')
      .eq('is_public', true);

    if (filters.type) {
      query = query.eq('type', filters.type);
    }

    if (filters.topic) {
      query = query.ilike('topic', `%${filters.topic}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching resources:', error);
    throw new AppError('Failed to fetch resources', 500);
  }
};

export default {
  searchResources,
  getResourceById,
  incrementResourceViews,
  getAllResources,
  getResourceUrl
};