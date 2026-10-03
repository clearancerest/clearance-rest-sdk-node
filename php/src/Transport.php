<?php

namespace ClearanceRest;

use ClearanceRest\Exceptions\ChallengeException;
use ClearanceRest\Exceptions\ChallengeRequestException;
use ClearanceRest\Exceptions\ChallengeTimeoutException;
use GuzzleHttp\ClientInterface;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Exception\GuzzleException;

/**
 * Servis isteklerini yürütür: `X-Service-Timeout` + `X-API-Key` header'ları,
 * zorunlu istemci-tarafı deadline ve yanıt sınıflandırması ({@see Outcome}).
 *
 * SDK ASLA süresiz beklemez — servis ölse ya da ağ sessizce düşse bile istemci
 * en geç (server timeout + grace)'te bir `ChallengeTimeoutException` ile döner.
 */
final class Transport
{
	public function __construct(
		private readonly ClientInterface $httpClient,
		private readonly ?string $apiKey,
		private readonly int $defaultTimeoutMs = 120_000,
		private readonly int $graceMs = 15_000,
	) {
	}

	/**
	 * URL ve query parametrelerini birleştirerek tam URL oluşturur. `null`
	 * değerli parametreler atlanır; diğerleri çağıran tarafından zaten
	 * string'e çevrilmiş olmalıdır (ör. bool'lar `'true'`/`'false'`).
	 *
	 * @param array<string, string|int|null> $params
	 */
	public static function buildUrl(string $baseUrl, string $path, array $params = []): string
	{
		$cleanBase = rtrim($baseUrl, '/');
		$cleanPath = str_starts_with($path, '/') ? $path : "/{$path}";

		$pairs = [];
		foreach ($params as $key => $value) {
			if ($value === null) {
				continue;
			}
			$pairs[] = rawurlencode((string) $key) . '=' . rawurlencode((string) $value);
		}

		$query = implode('&', $pairs);

		return $cleanBase . $cleanPath . ($query !== '' ? "?{$query}" : '');
	}

	/**
	 * @param array{
	 *   method?: 'GET'|'POST'|'PATCH'|'PUT'|'DELETE',
	 *   body?: array<string, mixed>|object|null,
	 *   headers?: array<string, string>,
	 *   timeout?: int|null,
	 *   service?: string,
	 *   rules?: array<int, array{0: callable, 1: string}>|null,
	 *   meta?: array<string, mixed>,
	 * } $options
	 */
	public function send(string $url, array $options = []): mixed
	{
		$method = $options['method'] ?? 'GET';
		$body = $options['body'] ?? null;
		$service = $options['service'] ?? 'clearance-rest';
		$rules = $options['rules'] ?? null;
		$meta = $options['meta'] ?? [];

		$serverTimeoutMs = isset($options['timeout']) && (int) $options['timeout'] > 0
			? (int) $options['timeout']
			: $this->defaultTimeoutMs;

		$headers = [ ...($options['headers'] ?? []), 'X-Service-Timeout' => (string) $serverTimeoutMs ];
		if ($this->apiKey) {
			$headers['X-API-Key'] = $this->apiKey;
		}

		// İstemci-tarafı kesin deadline: sunucunun beklemesi + ağ/kapanma payı.
		$clientDeadlineSeconds = ($serverTimeoutMs + $this->graceMs) / 1000;

		$requestOptions = [
			'headers' => $headers,
			'timeout' => $clientDeadlineSeconds,
			'connect_timeout' => $clientDeadlineSeconds,
			'http_errors' => false,
		];
		if ($body !== null) {
			$requestOptions['json'] = $body;
		}

		$startedAt = microtime(true);

		try {
			$response = $this->httpClient->request($method, $url, $requestOptions);
		} catch (GuzzleException $e) {
			$waitedMs = (int) ((microtime(true) - $startedAt) * 1000);

			if ($this->isTimeout($e)) {
				throw new ChallengeTimeoutException('İstek zaman aşımına uğradı (istemci deadline)', service: $service, waitedMs: $waitedMs);
			}

			throw new ChallengeRequestException("Ağ isteği başarısız oldu: {$e->getMessage()}", service: $service);
		}

		$status = $response->getStatusCode();
		$raw = (string) $response->getBody();
		$data = $this->decode($raw);

		return Outcome::resolve($data, [ 'status' => $status, 'service' => $service, ...$meta ], $rules);
	}

	private function decode(string $raw): mixed
	{
		if ($raw === '') {
			return null;
		}

		$decoded = json_decode($raw, true);

		// JSON olmayan bir gövde (ör. bir proxy'nin HTML hata sayfası) — HttpError
		// mesajını buna düşürebilmek için ham string olarak taşınır.
		return json_last_error() === JSON_ERROR_NONE ? $decoded : $raw;
	}

	private function isTimeout(GuzzleException $e): bool
	{
		if ($e instanceof ConnectException) {
			return true;
		}

		$message = $e->getMessage();

		// cURL errno 28 = CURLE_OPERATION_TIMEDOUT; Guzzle'ın `timeout`/`connect_timeout`
		// seçenekleri aşıldığında mesaja bunu gömer.
		return str_contains($message, 'cURL error 28') || str_contains($message, 'timed out') || str_contains($message, 'Operation timed out');
	}
}
