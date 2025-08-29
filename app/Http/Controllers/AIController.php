<?php

namespace App\Http\Controllers;

use App\Services\GeminiService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Exception;

class AIController extends Controller
{
    private GeminiService $geminiService;

    public function __construct(GeminiService $geminiService)
    {
        $this->geminiService = $geminiService;
    }

    /**
     * Enhance text using AI
     */
    public function enhanceText(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'text' => 'required|string|max:10000',
                'tool' => ['required', 'string', Rule::in(array_keys(GeminiService::TOOLS))],
                'language' => 'required|string|in:english,arabic'
            ]);

            $enhancedText = $this->geminiService->enhanceText(
                $validated['text'],
                $validated['tool'],
                $validated['language']
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'enhanced_text' => $enhancedText,
                    'original_text' => $validated['text'],
                    'tool_used' => $validated['tool'],
                    'language' => $validated['language']
                ]
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'error' => [
                    'message' => $e->getMessage(),
                    'type' => 'ai_enhancement_error'
                ]
            ], 500);
        }
    }

    /**
     * Get available AI tools
     */
    public function getTools(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'tools' => $this->geminiService->getAvailableTools()
            ]
        ]);
    }

    /**
     * Health check for AI service
     */
    public function healthCheck(): JsonResponse
    {
        try {
            // Test with a simple enhancement
            $testText = 'This is a test.';
            $this->geminiService->enhanceText($testText, 'improve', 'english');
            
            return response()->json([
                'success' => true,
                'data' => [
                    'status' => 'healthy',
                    'message' => 'AI service is operational'
                ]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'error' => [
                    'status' => 'unhealthy',
                    'message' => 'AI service is not operational',
                    'details' => $e->getMessage()
                ]
            ], 503);
        }
    }
}