<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

class GeminiService
{
    private string $apiKey;
    private string $baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key') ?? env('GEMINI_API_KEY');
        
        if (!$this->apiKey) {
            throw new Exception('Gemini API key is not configured');
        }
    }

    /**
     * Available AI tools for text enhancement
     */
    public const TOOLS = [
        'improve' => 'Improve Writing',
        'summarize' => 'Summarize',
        'headline' => 'Generate Headlines',
        'bias' => 'Check for Bias',
        'simplify' => 'Simplify Language',
        'translate' => 'Translate',
        'tone_professional' => 'Professional Tone',
        'tone_casual' => 'Casual Tone',
        'expand' => 'Expand Text',
        'shorten' => 'Shorten Text'
    ];

    /**
     * Generate prompt based on tool and language
     */
    private function getPrompt(string $text, string $tool, string $language): string
    {
        $baseInstruction = "You are a professional editor for a news organization. Your task is to process the following text. The final output must be in {$language}. Do not add any commentary, explanations, or labels (like \"Revised text:\"). Only provide the processed text itself.";
        
        $taskInstruction = match ($tool) {
            'summarize' => 'Summarize the text concisely for a news brief.',
            'headline' => 'Generate 3-5 compelling, SEO-friendly headlines for the news article text. Present them as a numbered list.',
            'bias' => 'Analyze the text for potential bias (e.g., political, confirmation, framing bias). Briefly explain any bias found and suggest a more neutral phrasing. If no significant bias is found, state that the text appears neutral.',
            'simplify' => 'Rewrite the text to be easily understandable by a general audience (around an 8th-grade reading level), while maintaining the core meaning.',
            'translate' => "Translate the following text into {$language}.",
            'tone_professional' => 'Rewrite the text in a formal, professional tone suitable for a news report or business communication.',
            'tone_casual' => 'Rewrite the text in a more casual, conversational tone, as if explaining it to a friend.',
            'expand' => 'Expand upon the following text, adding more detail, context, and relevant information to make it more comprehensive.',
            'shorten' => 'Shorten the following text, making it more concise and to the point while retaining the core information.',
            'improve' => 'Revise the text to make it suitable for a news article or a professional written piece. Focus on clarity, objectivity, conciseness, and impact. Ensure the tone is formal and informative.',
            default => 'Revise the text to make it suitable for a news article or a professional written piece. Focus on clarity, objectivity, conciseness, and impact. Ensure the tone is formal and informative.'
        };

        return "{$baseInstruction}\n\nTask: {$taskInstruction}\n\nOriginal text: \"{$text}\"";
    }

    /**
     * Enhance text using Gemini AI
     */
    public function enhanceText(string $text, string $tool = 'improve', string $language = 'english'): string
    {
        try {
            $prompt = $this->getPrompt($text, $tool, $language);
            
            $response = Http::timeout(30)
                ->withHeaders([
                    'Content-Type' => 'application/json',
                ])
                ->post($this->baseUrl . '?key=' . $this->apiKey, [
                    'contents' => [
                        [
                            'parts' => [
                                [
                                    'text' => $prompt
                                ]
                            ]
                        ]
                    ],
                    'generationConfig' => [
                        'temperature' => 0.7,
                        'topK' => 40,
                        'topP' => 0.95,
                        'maxOutputTokens' => 1024,
                    ]
                ]);

            if (!$response->successful()) {
                Log::error('Gemini API request failed', [
                    'status' => $response->status(),
                    'response' => $response->body()
                ]);
                throw new Exception('Failed to communicate with Gemini API: ' . $response->status());
            }

            $data = $response->json();
            
            if (!isset($data['candidates'][0]['content']['parts'][0]['text'])) {
                Log::error('Unexpected Gemini API response structure', ['response' => $data]);
                throw new Exception('Unexpected response format from Gemini API');
            }

            $enhancedText = $data['candidates'][0]['content']['parts'][0]['text'];
            
            if (empty(trim($enhancedText))) {
                throw new Exception('Received an empty response from the AI');
            }

            return trim($enhancedText);
            
        } catch (Exception $e) {
            Log::error('Error enhancing text with Gemini API', [
                'error' => $e->getMessage(),
                'tool' => $tool,
                'language' => $language,
                'text_length' => strlen($text)
            ]);
            
            throw new Exception('Failed to communicate with the AI service: ' . $e->getMessage());
        }
    }

    /**
     * Validate if a tool is supported
     */
    public function isValidTool(string $tool): bool
    {
        return array_key_exists($tool, self::TOOLS);
    }

    /**
     * Get all available tools
     */
    public function getAvailableTools(): array
    {
        return self::TOOLS;
    }
}