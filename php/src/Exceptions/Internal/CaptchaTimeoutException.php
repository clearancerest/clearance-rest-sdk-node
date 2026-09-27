<?php

namespace ClearanceRest\Exceptions\Internal;

use ClearanceRest\Exceptions\ChallengeTimeoutException;

/**
 * @internal `Captchas::resolve()`'e özgü kural. Bu sınıf export edilmez —
 * çağıran taraf `instanceof ChallengeTimeoutException` üzerinden yakalar.
 *
 * nonecap-browser poll-tabanlı timeout: `{ "status": "timeout" }` (transport
 * kuralı `error: 'timeout'` bekler, bu yüzden onu yakalamaz — burası yakalar).
 */
final class CaptchaTimeoutException extends ChallengeTimeoutException
{
	public static function fromBody(mixed $body, array $meta): self
	{
		return new self(
			'captcha çözümü zaman aşımına uğradı',
			service: 'captchas',
			data: $body,
			waitedMs: is_array($body) ? ($body['waitedMs'] ?? null) : null,
			jobId: is_array($body) ? ($body['jobId'] ?? null) : null,
		);
	}
}
