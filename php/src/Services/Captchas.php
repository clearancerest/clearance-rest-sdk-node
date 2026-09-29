<?php

namespace ClearanceRest\Services;

use ClearanceRest\Exceptions\Internal\CaptchaNoResultException;
use ClearanceRest\Exceptions\Internal\CaptchaProviderException;
use ClearanceRest\Exceptions\Internal\CaptchaTimeoutException;
use ClearanceRest\Transport;

final class Captchas
{
	private const TERMINAL_OK = [ 'solved', 'ready' ];

	public function __construct(
		private readonly Transport $transport,
		private readonly string $baseUrl,
	) {
	}

	/**
	 * Sağlayıcıdan bağımsız normalize edilmiş çözüm değeri (bkz. captchas API.md yanıt şekilleri):
	 *   capsolver AntiTurnstile/ReCaptcha → solution.token (veya gRecaptchaResponse)
	 *   capsolver ImageToText            → solution.text
	 *   nonecap-browser                  → token (üst seviye)
	 *   2captcha (her tip)               → code (üst seviye; "ERROR_..." değilse)
	 */
	public static function solutionValue(mixed $data): mixed
	{
		if (!is_array($data)) {
			return null;
		}

		$solution = $data['solution'] ?? null;
		if (is_array($solution)) {
			$value = $solution['token'] ?? $solution['gRecaptchaResponse'] ?? $solution['text'] ?? null;
			if ($value !== null) {
				return $value;
			}
		}

		if (($data['token'] ?? null) !== null) {
			return $data['token'];
		}

		if (is_string($data['code'] ?? null) && !str_starts_with($data['code'], 'ERROR_')) {
			return $data['code'];
		}

		return null;
	}

	// Üç sağlayıcının (capsolver/2captcha/nonecap) hata gövde şekli farklıdır — bu
	// eşleştirici hangi sağlayıcının hata döndürdüğünü gövde şeklinden ayırt eder.
	private static function isProviderError(mixed $data): bool
	{
		if (!is_array($data)) {
			return false;
		}

		if (!empty($data['errorId'])) {
			return true;
		}

		if (is_string($data['code'] ?? null) && str_starts_with($data['code'], 'ERROR_')) {
			return true;
		}

		if (is_string($data['status'] ?? null) && !in_array($data['status'], self::TERMINAL_OK, true)) {
			return true;
		}

		return false;
	}

	/**
	 * Captcha çözüm isteği gönderir ve çözüm gelene kadar bekler.
	 *
	 * Başarılıysa ham çözüm gövdesini döner; normalize edilmiş token/metin için
	 * {@see self::solutionValue()} kullanılır. Başarısız her sonuçta tipli bir
	 * exception fırlatır:
	 *   `ChallengeTimeoutException`   — süre doldu (sunucu/istemci deadline veya nonecap status:timeout)
	 *   `ChallengeProviderException`  — sağlayıcı hata döndürdü / çözemedi (`getProvider()`, `getProviderCode()`)
	 *   `ChallengeNoResultException`  — yanıt geldi ama token/solution yok
	 *
	 * @param array<string, mixed> $task sağlayıcıya iletilecek task (Zorunlu)
	 * @param string $captchaProvider 'capsolver' | '2captcha' | 'nonecap' | 'nonecap-browser'
	 * @return array<string, mixed>
	 */
	public function resolve(array $task, string $captchaProvider = 'capsolver', ?int $timeout = null): array
	{
		$url = Transport::buildUrl($this->baseUrl, '/resolve');

		return $this->transport->send($url, [
			'method' => 'POST',
			'body' => [ 'task' => $task, 'captcha_provider' => $captchaProvider ],
			'timeout' => $timeout,
			'service' => 'captchas',
			'meta' => [ 'captcha_provider' => $captchaProvider ],
			'rules' => [
				[ static fn ($d) => is_array($d) && ($d['status'] ?? null) === 'timeout', CaptchaTimeoutException::class ],
				[ self::isProviderError(...), CaptchaProviderException::class ],
				[ static fn ($d) => self::solutionValue($d) !== null, 'ok' ],
				[ static fn () => true, CaptchaNoResultException::class ],
			],
		]);
	}
}
