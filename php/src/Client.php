<?php

namespace ClearanceRest;

use ClearanceRest\Services\Captchas;
use ClearanceRest\Services\Emails;
use ClearanceRest\Services\Numbers;
use ClearanceRest\Services\Webhooks;
use GuzzleHttp\Client as GuzzleClient;
use GuzzleHttp\ClientInterface;

/**
 * clearance.rest servisleri (Captchas, Emails, Numbers, Webhooks) için istemci.
 *
 * ```php
 * $client = new Client(apiKey: 'cr_live_test');
 * $client->numbers->countries(numberProvider: 'herosms');
 * ```
 *
 * Hiçbir parametre verilmezse `CLEARANCE_REST_API_KEY` ve
 * `CLEARANCE_REST_{CAPTCHAS,EMAILS,NUMBERS,WEBHOOKS}_URL` ortam değişkenlerine düşer
 * (Node SDK'sıyla aynı isimler).
 */
final class Client
{
	public readonly Captchas $captchas;
	public readonly Emails $emails;
	public readonly Numbers $numbers;
	public readonly Webhooks $webhooks;

	/**
	 * @param string|null $apiKey `X-API-Key` header'ı olarak gönderilir; verilmezse
	 *   header hiç eklenmez.
	 * @param string|null $baseUrl tüm servislerin varsayılan taban adresi
	 *   (varsayılan `https://api.clearance.rest`); `{captchas,emails,numbers,webhooks}Url`
	 *   ile servis bazında ezilebilir.
	 * @param int $timeout `X-Service-Timeout` olarak gönderilen varsayılan üst sınır (ms).
	 *   Her çağrı kendi `timeout`'unu geçerek bunu ezebilir.
	 * @param int $graceMs istemci-tarafı deadline'ın sunucu timeout'una eklediği pay (ms).
	 * @param ClientInterface|null $httpClient enjekte edilebilir Guzzle client'ı — testlerde
	 *   gerçek ağ isteği atmadan sahte yanıt döndürmek için `GuzzleHttp\Handler\MockHandler`
	 *   tabanlı bir client verilebilir (Laravel'in `Http::fake()`'i bunu YAKALAMAZ, çünkü o
	 *   yalnızca `Http::get()/post()` gibi kendi metotlarından geçen istekleri görür).
	 *   Transport enjeksiyonu budur: HTTP'yi istediğiniz PSR-18 benzeri Guzzle client'ıyla yapabilirsiniz.
	 * @param string|null $webhooksUrl webhook servisinin taban adresi (`baseUrl`'i ezer)
	 */
	public function __construct(
		?string $apiKey = null,
		?string $baseUrl = null,
		?string $captchasUrl = null,
		?string $emailsUrl = null,
		?string $numbersUrl = null,
		int $timeout = 120_000,
		int $graceMs = 15_000,
		?ClientInterface $httpClient = null,
		?string $webhooksUrl = null,
	) {
		$apiKey ??= self::env('CLEARANCE_REST_API_KEY');
		$baseUrl = rtrim($baseUrl ?? self::env('CLEARANCE_REST_URL') ?? 'https://api.clearance.rest', '/');

		$transport = new Transport($httpClient ?? new GuzzleClient(), $apiKey, $timeout, $graceMs);

		$this->captchas = new Captchas($transport, $captchasUrl ?? self::env('CLEARANCE_REST_CAPTCHAS_URL') ?? "{$baseUrl}/captchas");
		$this->emails = new Emails($transport, $emailsUrl ?? self::env('CLEARANCE_REST_EMAILS_URL') ?? "{$baseUrl}/emails");
		$this->numbers = new Numbers($transport, $numbersUrl ?? self::env('CLEARANCE_REST_NUMBERS_URL') ?? "{$baseUrl}/numbers");
		$this->webhooks = new Webhooks($transport, $webhooksUrl ?? self::env('CLEARANCE_REST_WEBHOOKS_URL') ?? "{$baseUrl}/webhooks");
	}

	private static function env(string $name): ?string
	{
		$value = $_ENV[$name] ?? $_SERVER[$name] ?? getenv($name);

		return ($value === false || $value === null || $value === '') ? null : (string) $value;
	}
}
