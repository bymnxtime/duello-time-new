// Duello Time - Generate Question Edge Function
// Bu function Gemini AI'dan soru oluşturur (API key güvenliği için)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Request body'den category al
    const { category } = await req.json()

    if (!category) {
      throw new Error('Category gerekli')
    }

    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable set edilmemiş')
    }

    // Gemini'ye soru üretimi için prompt
    const randomId = Math.floor(Math.random() * 100000)
    const prompt = `${category} sorusu uret. JSON formatinda:
{"q":"soru metni","o":["A","B","C","D"],"c":0}

Kurallar:
- Soru kisa (max 50 karakter)
- Secenekler kisa (max 15 karakter)
- Ozel karakter kullanma (apostrof, tirnak, vs)
- Basit Turkce
- ID: ${randomId}

SADECE JSON yaz, baska hicbir sey yazma.`

    // Gemini API çağrısı
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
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
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API Error:', response.status, errorText)
      throw new Error(`Gemini API Error: ${response.status}`)
    }

    const data = await response.json()
    const text = data.candidates[0].content.parts[0].text

    // JSON parse et
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const question = JSON.parse(cleanText)

    return new Response(
      JSON.stringify({ success: true, question }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Edge Function Error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})
