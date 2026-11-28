const siteBaseUrl = normalizeBaseUrl(process.env.SMOKE_SITE_URL ?? 'https://hostingqr.com');
const apiBaseUrl = normalizeBaseUrl(process.env.SMOKE_API_URL ?? 'https://api.hostingqr.com');
const assetUrl = process.env.SMOKE_ASSET_URL;
const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS ?? 15_000);

let passedChecks = 0;

function normalizeBaseUrl(value) {
	return value.replace(/\/+$/, '');
}

function pass(message) {
	passedChecks += 1;
	console.log(`[pass] ${message}`);
}

function requireCondition(condition, message) {
	if (!condition) {
		throw new Error(message);
	}
}

async function request(url, expectedStatuses = [200], options = {}) {
	const response = await fetch(url, {
		...options,
		headers: {
			'user-agent': 'HostingQr production smoke check',
			...options.headers
		},
		signal: AbortSignal.timeout(timeoutMs)
	});

	requireCondition(
		expectedStatuses.includes(response.status),
		`${url} returned HTTP ${response.status}; expected ${expectedStatuses.join(' or ')}`
	);

	return response;
}

async function checkPublicRoute(path) {
	const response = await request(`${siteBaseUrl}${path}`);
	await response.body?.cancel();
	pass(`${path || '/'} returned HTTP 200`);
}

async function run() {
	console.log(`Checking ${siteBaseUrl} and ${apiBaseUrl}\n`);

	for (const path of ['', '/pricing', '/privacy', '/terms', '/sitemap.xml', '/robots.txt', '/paname', '/example']) {
		await checkPublicRoute(path);
	}

	const readyResponse = await request(`${apiBaseUrl}/api/ready`);
	const readiness = await readyResponse.json();
	requireCondition(readiness.status === 'ready', 'Readiness payload did not report status=ready');
	requireCondition(
		Number.isInteger(readiness.migrationCount) && readiness.migrationCount >= 15,
		`Readiness reported ${readiness.migrationCount ?? 'no'} migrations; expected at least 15`
	);
	pass(`API is ready with ${readiness.migrationCount} migrations`);

	const pingResponse = await request(`${apiBaseUrl}/api/ping`);
	const ping = await pingResponse.json();
	requireCondition(ping.name === 'HostingQr.Api', 'Ping payload did not identify HostingQr.Api');
	pass('API ping returned the production service');

	const authResponse = await request(`${apiBaseUrl}/api/auth/me`, [401]);
	await authResponse.body?.cancel();
	pass('Anonymous account access returned HTTP 401');

	const oauthResponse = await request(
		`${apiBaseUrl}/api/auth/google?returnPath=/dashboard`,
		[302, 307],
		{ redirect: 'manual' }
	);
	await oauthResponse.body?.cancel();
	const location = oauthResponse.headers.get('location');
	requireCondition(location, 'Google OAuth response did not include a Location header');

	const oauthUrl = new URL(location);
	requireCondition(oauthUrl.hostname === 'accounts.google.com', `Unexpected OAuth host: ${oauthUrl.hostname}`);
	requireCondition(
		oauthUrl.searchParams.get('redirect_uri') === `${apiBaseUrl}/api/auth/google/callback`,
		'Google OAuth callback does not use the production HTTPS API URL'
	);
	pass('Google OAuth uses the production HTTPS callback');

	if (assetUrl) {
		const assetResponse = await request(assetUrl);
		await assetResponse.body?.cancel();
		pass('Configured production asset is reachable');
	}

	console.log(`\nProduction smoke check passed (${passedChecks} checks).`);
}

run().catch((error) => {
	console.error(`\n[fail] ${error instanceof Error ? error.message : String(error)}`);
	process.exitCode = 1;
});
