import { Injectable, Logger } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { MenuService } from '../menu/menu.service';
import { VoiceAgentPayloadDto, VoiceAgentResponseDto } from './dto/voice-agent.dto';

interface ParsedAgentResult {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: Array<{ name: string; quantity: number; price?: number }>;
  paymentMethod: string;
  deliveryMethod: string;
  orderConfirmed: boolean;
  agentText: string;
}

@Injectable()
export class VoiceAgentService {
  private readonly logger = new Logger(VoiceAgentService.name);

  constructor(
    private readonly ordersService: OrdersService,
    private readonly menuService: MenuService,
  ) { }

  async processVoicePayload(payload: VoiceAgentPayloadDto): Promise<VoiceAgentResponseDto> {
    const sessionId = payload.sessionId || `session-${Date.now()}`;
    const errors: string[] = [];

    let transcript = '';
    if (payload.audioBase64) {
      try {
        transcript = await this.transcribeAudio(payload.audioBase64, payload.mimeType);
      } catch (error) {
        this.logger.error('STT failure', error);
        errors.push('Failed to transcribe audio.');
      }
    }

    if (!transcript && payload.text) {
      transcript = payload.text;
    }

    if (!transcript) {
      errors.push('No audio or text payload provided.');
    }

    const menuContext = await this.buildMenuContext();
    const agentResponse = await this.queryConversationalAgent(transcript, menuContext, payload.provider);

    const parsed = this.parseAgentResult(agentResponse);
    const responseDto: VoiceAgentResponseDto = {
      sessionId,
      transcript,
      agentText: parsed.agentText,
      orderConfirmed: parsed.orderConfirmed,
      errors,
    };

    if (parsed.orderConfirmed && parsed.items.length > 0) {
      try {
        const orderPayload = {
          customerName: parsed.customerName,
          customerPhone: parsed.customerPhone,
          address: parsed.deliveryAddress,
          deliveryAddress: parsed.deliveryAddress,
          userEmail: `${parsed.customerPhone || 'guest'}@voice-agent.local`,
          items: parsed.items.map((item) => ({
            name: item.name,
            price: item.price || 0,
            quantity: item.quantity,
          })),
          totalAmount: parsed.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0),
          deliveryMethod: parsed.deliveryMethod || 'Standard Delivery',
          paymentMethod: parsed.paymentMethod || 'cash',
          notes: 'Captured by voice agent',
          status: 'Pending',
        };

        const orderResult = await this.ordersService.createOrder(orderPayload);
        responseDto.orderId = orderResult._id || orderResult.id;
        responseDto.dispatchStatus = orderResult.dispatchStatus;
        responseDto.dispatchReference = orderResult.dispatchReference;
      } catch (error) {
        this.logger.error('Order creation failed', error);
        errors.push('Failed to save the confirmed order.');
      }
    }

    if (payload.provider !== 'groq') {
      try {
        const audioBase64 = await this.synthesizeSpeech(parsed.agentText || agentResponse);
        responseDto.audioBase64 = audioBase64;
      } catch (error) {
        this.logger.error('TTS failure', error);
        errors.push('Failed to synthesize voice response.');
      }
    }

    return responseDto;
  }

  private async transcribeAudio(audioBase64: string, mimeType?: string): Promise<string> {
    const apiUrl = process.env.WHISPER_API_URL || 'https://api.groq.com/openai/v1/audio/transcriptions';
    const apiKey = process.env.WHISPER_API_KEY || process.env.GROQ_API_KEY;
    if (!apiUrl || !apiKey) {
      throw new Error('Whisper configuration missing.');
    }

    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const formData = new FormData();
    const fileBlob = new Blob([audioBuffer], { type: mimeType || 'audio/wav' });
    formData.append('file', fileBlob, 'voice.webm');
    formData.append('model', 'whisper-large-v3');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) throw new Error('Whisper transcription failed');
    return data?.text || '';
  }

  private async buildMenuContext(): Promise<string> {
    const menus = await this.menuService.findAll();
    const items = menus.flatMap((menu) =>
      (menu.items || []).map((item) => ({
        category: menu.category,
        name: item.name,
        price: item.price,
      })),
    );
    return `Restaurant Menu:\n${items.map(i => `- ${i.name}: Rs. ${i.price}`).join('\n')}`;
  }

private async queryConversationalAgent(inputText: string, menuContext: string, provider?: string): Promise<string> {
    const prompt = `You are a Restaurant Order AI.
YOUR TASK:
1. Identify items from the menu: ${menuContext}
2. Collect Customer Name, Phone, and Address.
3. ONCE you have Name, Phone, and Address, you MUST set "orderConfirmed" to true immediately.
4. If info is missing, ask for it.

JSON Schema (RESPOND ONLY IN THIS FORMAT):
{
  "customerName": "string or null",
  "customerPhone": "string or null",
  "deliveryAddress": "string or null",
  "items": [{"name": "string", "quantity": number, "price": number}],
  "orderConfirmed": boolean,
  "agentText": "If confirmed, say 'Aapka order confirm ho gaya hai, shukriya'. If not, ask for missing info."
}

Customer input: ${inputText}`;

    // ... baaki fetch request wahi rahegi

    const apiUrl = process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1';
    const apiKey = process.env.GROQ_API_KEY;
    
    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: inputText },
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      this.logger.error('LLM API Error:', result);
      throw new Error('LLM request failed');
    }

    return result.choices[0].message.content;
  }

  private parseAgentResult(agentOutput: string): ParsedAgentResult {
    try {
      const parsed = JSON.parse(agentOutput);
      return {
        customerName: parsed.customerName || '',
        customerPhone: parsed.customerPhone || '',
        deliveryAddress: parsed.deliveryAddress || '',
        items: Array.isArray(parsed.items) ? parsed.items : [],
        paymentMethod: parsed.paymentMethod || 'cash',
        deliveryMethod: parsed.deliveryMethod || 'Standard Delivery',
        orderConfirmed: !!parsed.orderConfirmed,
        agentText: parsed.agentText || '',
      };
    } catch {
      return { customerName: '', customerPhone: '', deliveryAddress: '', items: [], paymentMethod: 'cash', deliveryMethod: 'Standard Delivery', orderConfirmed: false, agentText: agentOutput };
    }
  }

  private async synthesizeSpeech(text: string): Promise<string> {
    const apiUrl = process.env.PIPER_API_URL;
    if (!apiUrl) throw new Error('Piper TTS URL missing.');
    const response = await fetch(`${apiUrl}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await response.json();
    return data.audioBase64 || '';
  }
}

