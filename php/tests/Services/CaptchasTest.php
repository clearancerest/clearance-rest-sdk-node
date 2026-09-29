<?php

namespace ClearanceRest\Tests\Services;

use ClearanceRest\Client;
use ClearanceRest\Exceptions\ChallengeNoResultException;
use ClearanceRest\Exceptions\ChallengeProviderException;
use ClearanceRest\Exceptions\ChallengeTimeoutException;
use ClearanceRest\Services\Captchas;
use ClearanceRest\Tests\Support\RecordingClient;
use GuzzleHttp\Psr7\Response;
use PHPUnit\Framework\TestCase;

final class CaptchasTest extends TestCase
{
	private function clientWith(RecordingClient $recorder): Client
	{
		return new Client(apiKey: 'cr_live_test', httpClient: $recorder->client);
	}

	public function testResolveSendsTaskAndProviderInBody(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'solution' => [ 'token' => 'tok-1' ] ])),
		]);

		$out = $this->clientWith($recorder)->captchas->resolve(
			task: [ 'type' => 'AntiTurnstileTaskProxyLess', 'websiteKey' => '0x4AAA' ],
			captchaProvider: 'capsolver',
		);

		$this->assertSame('tok-1', Captchas::solutionValue($out));

		$request = $recorder->lastRequest();
		$this->assertSame('POST', $request->getMethod());
		$this->assertSame('/captchas/resolve', $request->getUri()->getPath());
		$body = json_decode((string) $request->getBody(), true);
		$this->assertSame('capsolver', $body['captcha_provider']);
		$this->assertSame('AntiTurnstileTaskProxyLess', $body['task']['type']);
	}

	public function testSolutionValuePrefersSolutionTokenThenTopLevelTokenThenCode(): void
	{
		$this->assertSame('a', Captchas::solutionValue([ 'solution' => [ 'token' => 'a' ] ]));
		$this->assertSame('b', Captchas::solutionValue([ 'solution' => [ 'gRecaptchaResponse' => 'b' ] ]));
		$this->assertSame('c', Captchas::solutionValue([ 'solution' => [ 'text' => 'c' ] ]));
		$this->assertSame('d', Captchas::solutionValue([ 'token' => 'd' ]));
		$this->assertSame('e', Captchas::solutionValue([ 'code' => 'e' ]));
		$this->assertNull(Captchas::solutionValue([ 'code' => 'ERROR_NO_SLOT_AVAILABLE' ]));
		$this->assertNull(Captchas::solutionValue([]));
		$this->assertNull(Captchas::solutionValue('not-an-array'));
	}

	public function testCapsolverErrorIdThrowsChallengeProviderExceptionWithProvider(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'errorId' => 1, 'errorCode' => 'ERROR_ZERO_BALANCE', 'errorDescription' => 'no balance' ])),
		]);

		try {
			$this->clientWith($recorder)->captchas->resolve(task: [ 'type' => 'X' ]);
			$this->fail('exception bekleniyordu');
		} catch (ChallengeProviderException $e) {
			$this->assertSame('capsolver', $e->getProvider());
			$this->assertSame('ERROR_ZERO_BALANCE', $e->getProviderCode());
			$this->assertSame('no balance', $e->getMessage());
		}
	}

	public function test2captchaErrorCodeThrowsChallengeProviderException(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'code' => 'ERROR_NO_SLOT_AVAILABLE' ])),
		]);

		try {
			$this->clientWith($recorder)->captchas->resolve(task: [ 'type' => 'X' ], captchaProvider: '2captcha');
			$this->fail('exception bekleniyordu');
		} catch (ChallengeProviderException $e) {
			$this->assertSame('2captcha', $e->getProvider());
			$this->assertSame('ERROR_NO_SLOT_AVAILABLE', $e->getProviderCode());
		}
	}

	public function testNonecapNonTerminalStatusThrowsChallengeProviderException(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'status' => 'processing' ])),
		]);

		try {
			$this->clientWith($recorder)->captchas->resolve(task: [ 'type' => 'X' ], captchaProvider: 'nonecap');
			$this->fail('exception bekleniyordu');
		} catch (ChallengeProviderException $e) {
			$this->assertSame('nonecap', $e->getProvider());
			$this->assertSame('processing', $e->getProviderCode());
		}
	}

	public function testNonecapBrowserStatusTimeoutThrowsChallengeTimeoutException(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'status' => 'timeout' ])),
		]);

		$this->expectException(ChallengeTimeoutException::class);
		$this->clientWith($recorder)->captchas->resolve(task: [ 'type' => 'X' ], captchaProvider: 'nonecap-browser');
	}

	public function testTerminalStatusWithoutSolutionThrowsChallengeNoResultException(): void
	{
		$recorder = new RecordingClient([
			new Response(200, [], json_encode([ 'status' => 'solved' ])),
		]);

		$this->expectException(ChallengeNoResultException::class);
		$this->clientWith($recorder)->captchas->resolve(task: [ 'type' => 'X' ], captchaProvider: 'nonecap');
	}
}
