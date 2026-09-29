<?php

namespace ClearanceRest\Exceptions\Internal;

use ClearanceRest\Exceptions\ChallengeProviderException;

/**
 * @internal `Captchas::resolve()`'e özgü kural. Bu sınıf export edilmez —
 * çağıran taraf `instanceof ChallengeProviderException` üzerinden yakalar.
 *
 * Üç sağlayıcının hata gövdesi tek sınıfta birleşir — gövde şekline göre
 * sağlayıcıyı ayırt eder:
 *   `{ errorId }`                     → capsolver runtime hatası
 *   `{ code: 'ERROR_...' }`           → 2captcha
 *   `{ status: <solved/ready dışı> }` → nonecap / nonecap-browser
 */
final class CaptchaProviderException extends ChallengeProviderException
{
	public static function fromBody(mixed $body, array $meta): self
	{
		if (is_array($body) && !empty($body['errorId'])) {
			return new self(
				$body['errorDescription'] ?? "capsolver errorCode {$body['errorCode']}",
				service: 'captchas',
				data: $body,
				provider: 'capsolver',
				providerCode: $body['errorCode'] ?? null,
			);
		}

		if (is_array($body) && is_string($body['code'] ?? null) && str_starts_with($body['code'], 'ERROR_')) {
			return new self(
				"2captcha: {$body['code']}",
				service: 'captchas',
				data: $body,
				provider: '2captcha',
				providerCode: $body['code'],
			);
		}

		$status = is_array($body) ? ($body['status'] ?? null) : null;

		return new self(
			"nonecap status: {$status}",
			service: 'captchas',
			data: $body,
			provider: $meta['captcha_provider'] ?? null,
			providerCode: $status,
		);
	}
}
