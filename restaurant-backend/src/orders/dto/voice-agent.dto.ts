export class VoiceAgentPayloadDto {
  sessionId?: string;
  audioBase64?: string;
  mimeType?: string;
  text?: string;
  provider?: 'groq' | 'ollama';
  autoConfirm?: boolean;
}

export class VoiceAgentResponseDto {
  sessionId: string;
  transcript: string;
  agentText: string;
  audioBase64?: string;
  orderConfirmed: boolean;
  orderId?: string;
  dispatchStatus?: string;
  dispatchReference?: string;
  errors?: string[];
}