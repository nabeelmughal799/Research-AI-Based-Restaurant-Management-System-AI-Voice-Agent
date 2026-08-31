import { Body, Controller, Post } from '@nestjs/common';
import { VoiceAgentService } from './voice-agent.service';
import { VoiceAgentPayloadDto, VoiceAgentResponseDto } from './dto/voice-agent.dto';

@Controller('orders/voice-agent')
export class VoiceAgentController {
  constructor(private readonly voiceAgentService: VoiceAgentService) {}

  @Post()
  async handleVoiceAgent(@Body() payload: VoiceAgentPayloadDto): Promise<VoiceAgentResponseDto> {
    return this.voiceAgentService.processVoicePayload(payload);
  }
}