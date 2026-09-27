<?php

namespace ClearanceRest;

use ClearanceRest\Services\Captchas;
use ClearanceRest\Services\Emails;
use ClearanceRest\Services\Numbers;
use GuzzleHttp\Client as GuzzleClient;
use GuzzleHttp\ClientInterface;

/**
 * clearance.rest servisleri (Captchas, Emails, Numbers) için istemci.
 *
 * ```php
 * $client = new Client(projectKey: 'example-web');
 * $client->numbers->countries(provider: 'herosms');
 * ```
 *
 * Hiçbir parametre verilmezse `CLEARANCE_REST_PROJECT_KEY` ve
 * `CLEARANCE_REST_{CAPTCHAS,EMAILS,NUMBERS}_URL` ortam değişkenlerine düşer
 * (Node SDK'sıyla aynı isimler).
 */
final class Client
{
	public readonly Captchas $captchas;
	public readonly Emails $emails;
	public readonly Numbers $numbers;

	/**
	 * @param string|null $projectKey `X-Project-Key` header'ı olarak gönderilir; verilmezse
	 *   header hiç eklenmez.
	 * @param string|null $baseUrl her üç servisin varsayılan taban adresi
	 *   (varsayılan `https://api.clearance.rest`); `{captchas,emails,numbers}Url`
	 *   ile servis bazında ezilebilir.
	 * @param int $timeout `X-Service-Timeout` olarak gönderilen varsayılan üst sınır (ms).
	 *   Her çağrı kendi `timeout`'unu geçerek bunu ezebilir.
	 * @param int $graceMs istemci-tarafı deadline'ın sunucu timeout'una eklediği pay (ms).
	 * @param ClientInterface|null $httpClient enjekte edilebilir Guzzle client'ı — testlerde
	 *   gerçek ağ isteği atmadan sahte yanıt döndürmek için `GuzzleHttp\Handler\MockHandler`
	 *   tabanlı bir client verilebilir (Laravel'in `Http::fake()`'i bunu YAKALAMAZ, çünkü o
	 *   yalnızca `Http::get()/post()` gibi kendi metotlarından geçen istekleri görür).
	 */
	public function __construct(
		?string $projectKey = null,
		?string $baseUrl = null,
		?string $captchasUrl = null,
		?string $emailsUrl = null,
		?string $numbersUrl = null,
		int $timeout = 120_000,
		int $graceMs = 15_000,
		?ClientInterface $httpClient = null,
	) {
		$projectKey ??= self::env('CLEARANCE_REST_PROJECT_KEY');
		$baseUrl = rtrim($baseUrl ?? self::env('CLEARANCE_REST_URL') ?? 'https://api.clearance.rest', '/');

		$transport = new Transport($httpClient ?? new GuzzleClient(), $projectKey, $timeout, $graceMs);

		$this->captchas = new Captchas($transport, $captchasUrl ?? self::env('CLEARANCE_REST_CAPTCHAS_URL') ?? "{$baseUrl}/captchas");
		$this->emails = new Emails($transport, $emailsUrl ?? self::env('CLEARANCE_REST_EMAILS_URL') ?? "{$baseUrl}/emails");
		$this->numbers = new Numbers($transport, $numbersUrl ?? self::env('CLEARANCE_REST_NUMBERS_URL') ?? "{$baseUrl}/numbers", $projectKey);
	}

	private static function env(string $name): ?string
	{
		$value = $_ENV[$name] ?? $_SERVER[$name] ?? getenv($name);

		return ($value === false || $value === null || $value === '') ? null : (string) $value;
	}
}
