import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WhatsAppWebhookService {
  private readonly logger = new Logger(WhatsAppWebhookService.name);

  async handle(payload: Record<string, any>, headers: Record<string, string>) {
    // Não presumimos que todo evento tenha o mesmo formato.
    // O adapter definitivo será ajustado ao contrato do BSP contratado.
    this.logger.log(`Webhook recebido. Header keys: ${Object.keys(headers).join(', ')}`);

    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    for (const entry of entries) {
      for (const change of entry?.changes ?? []) {
        const value = change?.value ?? {};
        const field = change?.field;

        if (field === 'smb_app_state_sync' || value?.event === 'smb_app_state_sync') {
          await this.handleContactSync(value);
        } else if (value?.messages?.length) {
          this.logger.log(`Evento com ${value.messages.length} mensagem(ns) recebida(s)`);
          // TODO: persistir evento idempotentemente e encaminhar ao fluxo de negócio.
        } else if (value?.statuses?.length) {
          this.logger.log(`Evento com ${value.statuses.length} atualização(ões) de status`);
          // TODO: atualizar CampaignRecipient pelo providerMessageId.
        }
      }
    }

    // 360dialog também documenta eventos próprios de coexistência.
    if (payload?.event === 'smb_app_state_sync') {
      await this.handleContactSync(payload?.data ?? payload);
    }
  }

  private async handleContactSync(data: Record<string, any>) {
    const changes = data?.state_sync ?? [];
    for (const item of changes) {
      if (item?.type !== 'contact' || !item?.contact?.phone_number) continue;
      const phone = String(item.contact.phone_number).replace(/\D/g, '');
      const name = item.contact.full_name ?? item.contact.first_name ?? null;
      const action = item.action;
      this.logger.log(`Contato sincronizado: ${phone}; ação: ${action ?? 'upsert'}`);
      // TODO: persistir via ContactsService/Prisma.
      // Nunca marcar consentimento de marketing automaticamente pela sincronização.
    }
  }
}
