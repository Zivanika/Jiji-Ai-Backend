import { asyncHandler } from '../middleware/errorHandler.js';
import { searchResources } from '../services/resourceService.js';
import { saveQuery } from '../services/queryService.js';
import { generateResponse, formatResponse } from '../services/aiService.js';

export const askJiji = asyncHandler(async (req, res) => {
  const startTime = Date.now();
  
  const { query, userId, sessionId } = req.body;

  const aiResponse = await generateResponse(query);

  const resources = await searchResources(query);
  // console.log(resources);

  const formattedResponse = formatResponse(aiResponse, resources);

  try {
    const queryData = {
      user_id: userId || null,
      query_text: query,
      response_text: aiResponse.answer,
      matched_resources: resources.map(r => r.id),
      session_id: sessionId || null,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      response_time_ms: Date.now() - startTime,
      was_successful: true
    };

    await saveQuery(queryData);
  } catch (error) {
    console.error('Failed to save query:', error);
  }

  res.status(200).json({
    success: true,
    data: formattedResponse,
    meta: {
      processingTimeMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    }
  });
});

export const healthCheck = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV
    }
  });
});

export default {
  askJiji,
  healthCheck
};