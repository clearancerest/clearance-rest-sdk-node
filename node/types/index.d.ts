// Node girişi: ortam değişkenleriyle yapılandırılan servis singleton'ları + `createClient`.
export * from './common';
import type { CaptchasService, EmailsService, NumbersService, WebhooksService } from './common';

export const captchas: CaptchasService;
export const emails: EmailsService;
export const numbers: NumbersService;
export const webhooks: WebhooksService;

/** Elde kalan inspector event'lerini gönderir (INSPECTOR_URL yoksa no-op). */
export function flush(): Promise<void>;
/** Çağrı ağacına label enjekte eder; içindeki tüm SDK istekleri event'lerine bu label'ları ekler. */
export function with_labels<T>(labels: Record<string, any>, fn: () => T): T;
