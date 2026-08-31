import { Body, Controller, Header, Post } from '@nestjs/common';
import { AiAgentService } from './ai-agent.service';

@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('incoming-call')
  @Header('Content-Type', 'text/xml; charset=utf-8')
  incomingCall(@Body() body: { CallSid?: string }) {
    return this.aiAgentService.buildIncomingCallTwiML(body?.CallSid);
  }

  @Post('process-speech')
  @Header('Content-Type', 'text/xml; charset=utf-8')
  processSpeech(@Body() body: { SpeechResult?: string; CallSid?: string }) {
    return this.aiAgentService.handleSpeechResult(body);
  }

  @Post('chat')
  async handleChat(@Body('text') text: string) {
    return this.aiAgentService.processChat(text);
  }
}