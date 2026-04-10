/**
 * AI Question Generator using Gemini API
 */

// Gemini API Key - DEĞIŞTIR!
const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

/**
 * Generate AI questions about a person
 * @param {string} personName - The person's name
 * @param {string} category - Optional category
 * @returns {Promise<Array>} Array of question objects
 */
async function generateAIQuestions(personName, category = '') {
    const prompt = `${personName} hakkında 5 adet çoktan seçmeli soru oluştur. ${category ? `Kategori: ${category}.` : ''}

Her soru için:
- Soru metni
- 4 şık (A, B, C, D)
- Doğru cevap (0-3 arası index)

Sorular orta zorlukta olsun ve ${personName} hakkında ilginç bilgiler içersin.

Cevabı SADECE JSON formatında ver, başka bir şey yazma:

{
  "questions": [
    {
      "question": "Soru metni?",
      "options": ["Şık A", "Şık B", "Şık C", "Şık D"],
      "correctIndex": 2
    }
  ]
}`;

    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();

        // Extract text from Gemini response
        const textContent = data.candidates[0].content.parts[0].text;

        // Parse JSON from response (remove markdown if present)
        let jsonText = textContent.trim();
        if (jsonText.startsWith('```json')) {
            jsonText = jsonText.replace(/```json\n/, '').replace(/\n```$/, '');
        } else if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```\n/, '').replace(/\n```$/, '');
        }

        const result = JSON.parse(jsonText);

        // Validate and return questions
        if (result.questions && Array.isArray(result.questions)) {
            return result.questions.slice(0, 5); // Max 5 questions
        }

        throw new Error('Invalid response format from AI');

    } catch (error) {
        console.error('AI Question Generation Error:', error);

        // Fallback: Return demo questions if AI fails
        return getFallbackQuestions(personName);
    }
}

/**
 * Fallback questions if AI fails
 */
function getFallbackQuestions(personName) {
    return [
        {
            question: `${personName} hakkında hangisi doğrudur?`,
            options: ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
            correctIndex: 0
        },
        {
            question: `${personName} ile ilgili hangisi yanlıştır?`,
            options: ["Şık 1", "Şık 2", "Şık 3", "Şık 4"],
            correctIndex: 1
        },
        {
            question: `${personName} ne zaman doğdu?`,
            options: ["1900", "1920", "1940", "1960"],
            correctIndex: 2
        },
        {
            question: `${personName} hangi alanda ünlüdür?`,
            options: ["Spor", "Müzik", "Bilim", "Siyaset"],
            correctIndex: 0
        },
        {
            question: `${personName} hakkında ilginç bir bilgi:`,
            options: ["Bilgi A", "Bilgi B", "Bilgi C", "Bilgi D"],
            correctIndex: 3
        }
    ];
}

/**
 * Test function
 */
async function testAIQuestions() {
    console.log('Testing AI Question Generator...');
    const questions = await generateAIQuestions('Atatürk', 'tarih');
    console.log('Generated questions:', questions);
    return questions;
}
