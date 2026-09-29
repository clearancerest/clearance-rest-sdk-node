<?php

namespace ClearanceRest\Services;

use ClearanceRest\Exceptions\ChallengeRequestException;
use ClearanceRest\Exceptions\Internal\WaitNoCodeException;
use ClearanceRest\Transport;

final class Emails
{
	private const KNOWN_PROVIDERS = [ 'gmail', 'outlook' ];

	public function __construct(
		private readonly Transport $transport,
		private readonly string $baseUrl,
	) {
	}

	private function requireProvider(string $emailProvider): string
	{
		if (!in_array($emailProvider, self::KNOWN_PROVIDERS, true)) {
			throw new ChallengeRequestException("emailProvider 'gmail' ya da 'outlook' olmalıdır, alınan: {$emailProvider}", service: 'emails');
		}

		return $emailProvider;
	}

	/**
	 * Eşleşen bir e-posta gelene kadar senkron olarak bekler.
	 *
	 * Süre dolarsa `ChallengeTimeoutException` fırlatır. Bir `codeRegex` verildiyse
	 * ve eşleşen e-postadan kod çıkarılamadıysa `ChallengeNoResultException` fırlatır
	 * (`requireCode: false` ile kapatılabilir — o zaman `code: null` içeren gövde döner).
	 *
	 * @param string|null $emailAccount alıcı e-posta adresi
	 * @param string|null $emailSender gönderici e-posta adresi
	 * @param int|null $timestamp bu andan sonra gelen e-postalar dikkate alınır
	 * @param string|null $matchRegex e-posta içeriği filtresi
	 * @param string|null $codeRegex e-posta içeriğinden kod çıkarma regex'i
	 * @param bool $requireCode `codeRegex` verildiyse kod zorunlu mu
	 * @return array<string, mixed>
	 */
	public function wait(
		?string $emailAccount = null,
		?string $emailSender = null,
		?int $timestamp = null,
		?string $matchRegex = null,
		?string $codeRegex = null,
		bool $requireCode = true,
		?int $timeout = null,
	): array {
		$params = array_filter([
			'email_account' => $emailAccount,
			'email_sender' => $emailSender,
			'timestamp' => $timestamp,
			'match_regex' => $matchRegex,
			'code_regex' => $codeRegex,
		], static fn ($v) => $v !== null);

		$url = Transport::buildUrl($this->baseUrl, '/get-email', $params);

		$needCode = $codeRegex !== null && $requireCode;

		return $this->transport->send($url, [
			'method' => 'GET',
			'timeout' => $timeout,
			'service' => 'emails',
			'rules' => $needCode
				? [
					[ static fn ($d) => $d === null || ($d['code'] ?? null) === null || $d['code'] === '', WaitNoCodeException::class ],
					[ static fn () => true, 'ok' ],
				]
				: null,
		]);
	}

	/**
	 * `/{email_provider}/oauth/start`'ı sunucu-sunucu çağırır ve kullanıcının tarayıcısının
	 * yönlendirileceği consent URL'ini döner. `clientState` opaktır — callback'te
	 * (hem front-channel query'de hem de `oauthResult`'ın gövdesinde) aynen geri gelir;
	 * çağıran bunu hangi oturuma/kullanıcıya ait olduğunu doğrulamak için kullanabilir.
	 *
	 * @param string $emailProvider 'gmail' | 'outlook' (Zorunlu)
	 * @param string $returnUrl OAuth tamamlandığında dönülecek URL (Zorunlu)
	 * @param string $clientState opak durum değeri (Zorunlu)
	 * @return array<string, mixed>
	 */
	public function oauthStart(string $emailProvider, string $returnUrl, string $clientState, ?int $timeout = null): array
	{
		$emailProvider = $this->requireProvider($emailProvider);

		$url = Transport::buildUrl($this->baseUrl, "/{$emailProvider}/oauth/start", [
			'return_url' => $returnUrl,
			'client_state' => $clientState,
		]);

		return $this->transport->send($url, [
			'method' => 'GET',
			'timeout' => $timeout,
			'service' => 'emails',
			'meta' => [ 'email_provider' => $emailProvider ],
		]);
	}

	/**
	 * `/{email_provider}/oauth/callback`'ten sonra üretilen tek kullanımlık `token`'ı
	 * sunucu-sunucu teyit eder. Token ilk okunuşta silinir — bir callback isteği
	 * başına yalnızca bir kez çağrılmalıdır.
	 *
	 * @param string $emailProvider 'gmail' | 'outlook' (Zorunlu)
	 * @param string $token `oauth/callback`'in ürettiği tek kullanımlık token (Zorunlu)
	 * @return array<string, mixed>
	 */
	public function oauthResult(string $emailProvider, string $token, ?int $timeout = null): array
	{
		$emailProvider = $this->requireProvider($emailProvider);

		$url = Transport::buildUrl($this->baseUrl, "/{$emailProvider}/oauth/result", [ 'token' => $token ]);

		return $this->transport->send($url, [
			'method' => 'GET',
			'timeout' => $timeout,
			'service' => 'emails',
			'meta' => [ 'email_provider' => $emailProvider ],
		]);
	}

	/**
	 * Bu tenant için bağlı tüm hesapları (`emailProvider`'a göre gmail veya outlook)
	 * listeler (`GET /{email_provider}/accounts`). Token'lar asla dönmez.
	 *
	 * @param string $emailProvider 'gmail' | 'outlook' (Zorunlu)
	 * @return array<string, mixed>
	 */
	public function accounts(string $emailProvider, ?int $timeout = null): array
	{
		$emailProvider = $this->requireProvider($emailProvider);

		$url = Transport::buildUrl($this->baseUrl, "/{$emailProvider}/accounts");

		return $this->transport->send($url, [
			'method' => 'GET',
			'timeout' => $timeout,
			'service' => 'emails',
			'meta' => [ 'email_provider' => $emailProvider ],
		]);
	}

	/**
	 * Bir hesabın watch/subscription'ını durdurur ve kaydını siler
	 * (`POST /{email_provider}/accounts/disconnect`). Hesap zaten bağlı değilse
	 * servis `404` döner — bu durumda `ChallengeRequestException` fırlar
	 * (`getStatus() === 404` ile ayırt edilebilir).
	 *
	 * @param string $emailProvider 'gmail' | 'outlook' (Zorunlu)
	 * @param string $email bağlantısı kesilecek hesabın adresi (Zorunlu)
	 * @return array<string, mixed>
	 */
	public function disconnect(string $emailProvider, string $email, ?int $timeout = null): array
	{
		$emailProvider = $this->requireProvider($emailProvider);

		$url = Transport::buildUrl($this->baseUrl, "/{$emailProvider}/accounts/disconnect");

		return $this->transport->send($url, [
			'method' => 'POST',
			'body' => [ 'email' => $email ],
			'timeout' => $timeout,
			'service' => 'emails',
			'meta' => [ 'email_provider' => $emailProvider ],
		]);
	}
}
