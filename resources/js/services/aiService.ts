import axios from 'axios';

export type AiTool = 
  | 'improve'
  | 'summarize'
  | 'headline'
  | 'bias'
  | 'simplify'
  | 'translate'
  | 'tone_professional'
  | 'tone_casual'
  | 'expand'
  | 'shorten';

export type Language = 'english' | 'arabic';

interface AIResponse {
  success: boolean;
  data?: {
    enhanced_text: string;
    original_text: string;
    tool_used: string;
    language: string;
  };
  error?: {
    message: string;
    type: string;
  };
}

interface ToolsResponse {
  success: boolean;
  data?: {
    tools: Record<string, string>;
  };
  error?: {
    message: string;
    type: string;
  };
}

interface HealthResponse {
  success: boolean;
  data?: {
    status: string;
    message: string;
  };
  error?: {
    status: string;
    message: string;
    details: string;
  };
}

/**
 * Enhance text using AI through Laravel backend
 */
export async function enhanceText(
  text: string,
  tool: AiTool,
  language: Language = 'english'
): Promise<string> {
  try {
    const response = await axios.post<AIResponse>('/api/ai/enhance-text', {
      text,
      tool,
      language
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    });

    if (response.data.success && response.data.data) {
      return response.data.data.enhanced_text;
    } else {
      throw new Error(response.data.error?.message || 'Failed to enhance text');
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in.');
      } else if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors;
        const firstError = validationErrors ? Object.values(validationErrors)[0] : null;
        throw new Error(Array.isArray(firstError) ? firstError[0] : 'Invalid input data');
      } else if (error.response?.data?.error?.message) {
        throw new Error(error.response.data.error.message);
      }
    }
    
    console.error('AI Enhancement Error:', error);
    throw new Error('Failed to enhance text. Please try again.');
  }
}

/**
 * Get available AI tools
 */
export async function getAvailableTools(): Promise<Record<string, string>> {
  try {
    const response = await axios.get<ToolsResponse>('/api/ai/tools', {
      headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    });

    if (response.data.success && response.data.data) {
      return response.data.data.tools;
    } else {
      throw new Error(response.data.error?.message || 'Failed to get tools');
    }
  } catch (error) {
    console.error('Get Tools Error:', error);
    throw new Error('Failed to get available tools');
  }
}

/**
 * Check AI service health
 */
export async function checkAIHealth(): Promise<{ status: string; message: string }> {
  try {
    const response = await axios.get<HealthResponse>('/api/ai/health', {
      headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    });

    if (response.data.success && response.data.data) {
      return {
        status: response.data.data.status,
        message: response.data.data.message
      };
    } else {
      return {
        status: 'unhealthy',
        message: response.data.error?.message || 'AI service is not operational'
      };
    }
  } catch (error) {
    console.error('AI Health Check Error:', error);
    return {
      status: 'unhealthy',
      message: 'Failed to check AI service health'
    };
  }
}

/**
 * Validate if a tool is supported
 */
export function isValidTool(tool: string): tool is AiTool {
  const validTools: AiTool[] = [
    'improve',
    'summarize',
    'headline',
    'bias',
    'simplify',
    'translate',
    'tone_professional',
    'tone_casual',
    'expand',
    'shorten'
  ];
  
  return validTools.includes(tool as AiTool);
}

/**
 * Validate if a language is supported
 */
export function isValidLanguage(language: string): language is Language {
  return language === 'english' || language === 'arabic';
}

export default {
  enhanceText,
  getAvailableTools,
  checkAIHealth,
  isValidTool,
  isValidLanguage
};