import { AiAgentService } from './ai-agent.service';

describe('AiAgentService', () => {
  let service: AiAgentService;
  let ordersService: { create: jest.Mock };

  beforeEach(() => {
    ordersService = {
      create: jest.fn().mockResolvedValue({}),
    };

    service = new AiAgentService(ordersService as any);
  });

  it('builds an incoming-call TwiML response for Twilio', () => {
    const xml = service.buildIncomingCallTwiML('CA123');

    expect(xml).toContain('<Response>');
    expect(xml).toContain('<Gather');
    expect(xml).toContain('action="/ai-agent/process-speech"');
    expect(xml).toContain('input="speech"');
    expect(xml).toContain('language="ur-PK"');
  });

  it('saves an order when the AI completes the required fields', async () => {
    jest.spyOn(service as any, 'queryGroq').mockResolvedValue({
      order_detected: true,
      items: [{ name: 'Biryani', quantity: 1 }],
      customer_name: 'Ali',
      phone: '03001234567',
      address: 'Lahore',
      ai_response: 'Ji zaroor, aapka order confirm ho gaya hai.',
    });

    const xml = await service.handleSpeechResult({ SpeechResult: 'I want one biryani', CallSid: 'CA123' });

    expect(ordersService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        customer_name: 'Ali',
        phone: '03001234567',
        address: 'Lahore',
        items: [{ name: 'Biryani', quantity: 1 }],
        total_price: 0,
        status: 'Pending',
      }),
    );
    expect(xml).toContain('<Say');
    expect(xml).toContain('Ji zaroor');
  });
});
