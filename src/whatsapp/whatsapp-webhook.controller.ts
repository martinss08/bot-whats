import { Controller, Get, Post, Query, Body, Headers, HttpCode, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsAppWebhookService } from './whatsapp-webhook.service';

@Controller('webhooks/whatsapp')
export class WhatsAppWebhookController {
  constructor(
    private readonly config: ConfigService,
    private readonly webhookService: WhatsAppWebhookService,
  ) {}

  // Verificação GET usada no processo de configuração do webhook da Meta.
  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const expected = this.config.get<string>('WHATSAPP_VERIFY_TOKEN');
    if (mode !== 'subscribe' || !expected || token !== expected) {
      throw new UnauthorizedException('Token de verificação inválido');
    }
    return challenge;
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  async receive(@Body() payload: Record<string, any>, @Headers() headers: Record<string, string>) {
    // TODO segurança: validar a assinatura conforme o contrato do provedor escolhido
    // antes de processar eventos em produção.
    await this.webhookService.handle(payload, headers);
    return { received: true };
  }
}
