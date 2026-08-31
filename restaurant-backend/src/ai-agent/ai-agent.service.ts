import { Injectable } from '@nestjs/common';
import Groq from 'groq-sdk';
import { OrdersService } from '../orders/orders.service';

interface ParsedSpeechResponse {
  order_detected: boolean;
  items: Array<{ name: string; quantity: number }>;
  customer_name: string;
  phone: string;
  address: string;
  ai_response: string;
}

interface VoiceCallState {
  customer_name: string;
  phone: string;
  address: string;
  items: Array<{ name: string; quantity: number }>;
  order_detected: boolean;
  last_ai_response: string;
  turn_count: number;
  saved: boolean;
}

@Injectable()
export class AiAgentService {
  private readonly groq: Groq;
  private readonly callStates = new Map<string, VoiceCallState>();

  constructor(private readonly ordersService: OrdersService) {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  buildIncomingCallTwiML(callSid?: string): string {
    const actionUrl = '/ai-agent/process-speech';
    const callReference = callSid ? ` for ${callSid}` : '';

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="${actionUrl}" method="POST" timeout="5" speechTimeout="auto" language="ur-PK" finishOnKey="#">
    <Say voice="Polly.Naja" language="ur-PK">Aap ka order le rahe hain${callReference}. Aap apna order bata dein.</Say>
  </Gather>
</Response>`;
  }

  async handleSpeechResult(payload: { SpeechResult?: string; CallSid?: string }) {
    const speechResult = payload.SpeechResult?.trim() || '';
    const callSid = payload.CallSid || 'default';
    const state = this.getOrCreateState(callSid);

    const parsedResponse = await this.queryGroq(state, speechResult);

    state.turn_count += 1;
    state.order_detected = parsedResponse.order_detected || state.order_detected;
    state.customer_name = parsedResponse.customer_name?.trim() || state.customer_name;
    state.phone = parsedResponse.phone?.trim() || state.phone;
    state.address = parsedResponse.address?.trim() || state.address;
    state.items = Array.isArray(parsedResponse.items) && parsedResponse.items.length > 0 ? parsedResponse.items : state.items;
    state.last_ai_response = parsedResponse.ai_response || state.last_ai_response;

    if (this.isOrderReady(state) && !state.saved) {
      await this.saveOrder(state);
      state.saved = true;
    }

    const shouldContinue = !this.isOrderReady(state);
    return this.buildResponseTwiML(state.last_ai_response, shouldContinue);
  }

  async processChat(userText: string) {
    try {
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an expert AI Voice Agent / Waiter for a Pakistani restaurant.
            Analyze the user's speech and extract restaurant order information.

            CRITICAL INSTRUCTION 1: You must respond ONLY with a raw, valid JSON object. Do not include markdown code blocks or extra text outside the JSON.

            CRITICAL INSTRUCTION 2: Write the "ai_response" ONLY in polite, natural Roman Urdu (Urdu written in English script). Keep it short and friendly.

            JSON Structure:
            {
              "order_detected": true/false,
              "items": [{"name": "item name", "quantity": 1}],
              "customer_name": "extracted name or empty string",
              "phone": "extracted phone or empty string",
              "address": "extracted address or empty string",
              "ai_response": "Your friendly conversational reply to the customer in Roman Urdu."
            }

            Guidelines:
            - Ask for missing details politely one by one or together in Roman Urdu.
            - If everything is present and the order is complete, confirm final order nicely in Roman Urdu.`
          },
          {
            role: 'user',
            content: userText,
          },
        ],
        model: 'llama-3.1-8b-instant',
        temperature: 0.5,
      });

      const responseText = completion.choices[0]?.message?.content || '{}';
      return JSON.parse(responseText.trim());
    } catch (error) {
      console.error('Groq AI Error:', error);
      return {
        order_detected: false,
        items: [],
        customer_name: '',
        phone: '',
        address: '',
        ai_response: 'Maaf kijye, main aap ka request process nahi kar saka.',
      };
    }
  }

  private async queryGroq(state: VoiceCallState, userText: string): Promise<ParsedSpeechResponse> {
    const knownContext = [
      state.customer_name ? `customer_name: ${state.customer_name}` : '',
      state.phone ? `phone: ${state.phone}` : '',
      state.address ? `address: ${state.address}` : '',
      state.items.length ? `items: ${state.items.map((item) => `${item.name} x ${item.quantity}`).join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an expert AI phone agent for a Pakistani restaurant. Keep the conversation natural in Roman Urdu.
            Use the existing known information when the caller provides new details.
            Always reply with a raw JSON object using this structure:
            {
              "order_detected": true/false,
              "items": [{"name": "item name", "quantity": 1}],
              "customer_name": "extracted values or empty string",
              "phone": "extracted values or empty string",
              "address": "extracted values or empty string",
              "ai_response": "friendly Roman Urdu response"
            }
            If details are missing, ask for them politely one at a time or together in Roman Urdu.`
          },
          {
            role: 'user',
            content: `Known details so far:\n${knownContext || 'None yet'}\n\nLatest caller speech:\n${userText || 'No speech captured.'}`,
          },
        ],
        model: 'llama-3.1-8b-instant',
        temperature: 0.5,
      });

      const responseText = completion.choices[0]?.message?.content || '{}';
      return JSON.parse(responseText.trim());
    } catch (error) {
      console.error('Groq AI Error:', error);
      return {
        order_detected: false,
        items: [],
        customer_name: state.customer_name,
        phone: state.phone,
        address: state.address,
        ai_response: 'Maaf kijye, mujhe aap ka order samajh nahi aaya. Aap dobara bata dein.',
      };
    }
  }

  private getOrCreateState(callSid: string): VoiceCallState {
    const existing = this.callStates.get(callSid);
    if (existing) {
      return existing;
    }

    const state: VoiceCallState = {
      customer_name: '',
      phone: '',
      address: '',
      items: [],
      order_detected: false,
      last_ai_response: '',
      turn_count: 0,
      saved: false,
    };

    this.callStates.set(callSid, state);
    return state;
  }

  private isOrderReady(state: VoiceCallState): boolean {
    return Boolean(
      state.order_detected &&
        state.customer_name &&
        state.phone &&
        state.address &&
        state.items.length,
    );
  }

  private buildResponseTwiML(message: string, shouldContinue: boolean): string {
    const safeMessage = message.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    if (shouldContinue) {
      return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="/ai-agent/process-speech" method="POST" timeout="5" speechTimeout="auto" language="ur-PK" finishOnKey="#">
    <Say voice="Polly.Naja" language="ur-PK">${safeMessage}</Say>
  </Gather>
</Response>`;
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Naja" language="ur-PK">${safeMessage}</Say>
</Response>`;
  }

  private async saveOrder(state: VoiceCallState): Promise<void> {
    await this.ordersService.createOrder({
      customer_name: state.customer_name,
      phone: state.phone,
      address: state.address,
      items: state.items,
      total_price: 0,
      status: 'Pending',
    });
  }
}