import type { RiskLevel, UrlAnalysisResult, UrlFlag } from '@/types';

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 'tiny.one', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rb.gy', 'shorturl.at', 's.id', 'rebrand.ly', 'lnkd.in', 'tiny.cc',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'click', 'tk', 'ml', 'ga', 'cf', 'gq', 'zip', 'mov', 'loan', 'work',
  'cam', 'rest', 'icu', 'monster', 'vip', 'shop', 'buzz', 'cfd', 'sbs', 'live',
]);

const SUSPICIOUS_PARAM_KEYS = new Set([
  'otp', 'pin', 'cvv', 'password', 'pwd', 'kyc', 'fee', 'amt', 'amount', 'upi',
  'token', 'redirect', 'next', 'url', 'callback', 'verify', 'claim', 'login', 'bank',
]);

const PROTECTED_BRANDS: Array<{ brand: string; officialDomains: string[] }> = [
  { brand: 'sbi', officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'statebankofindia.com'] },
  { brand: 'hdfc', officialDomains: ['hdfcbank.com', 'hdfc.com'] },
  { brand: 'icici', officialDomains: ['icicibank.com'] },
  { brand: 'axis', officialDomains: ['axisbank.com'] },
  { brand: 'kotak', officialDomains: ['kotak.com'] },
  { brand: 'pnb', officialDomains: ['pnbindia.in'] },
  { brand: 'baroda', officialDomains: ['bankofbaroda.in'] },
  { brand: 'canara', officialDomains: ['canarabank.com'] },
  { brand: 'bajaj', officialDomains: ['bajajfinserv.in', 'bajajfinance.in'] },
  { brand: 'muthoot', officialDomains: ['muthootfinance.com'] },
  { brand: 'rbi', officialDomains: ['rbi.org.in'] },
  { brand: 'mudra', officialDomains: ['mudra.org.in'] },
  { brand: 'cybercrime', officialDomains: ['cybercrime.gov.in'] },
  { brand: 'paytm', officialDomains: ['paytm.com'] },
  { brand: 'phonepe', officialDomains: ['phonepe.com'] },
  { brand: 'gpay', officialDomains: ['pay.google.com'] },
];

const IPV4_RE = /^(\d{1,3}\.){3}\d{1,3}$/;
const IPV6_RE = /^\[?[0-9a-fA-F:]+\]?$/;
const URL_EXTRACT_RE = /\b((?:https?:\/\/|www\.)[^\s<>"{}|\\^`]+|(?:[a-z0-9-]+\.)+(?:xyz|top|click|tk|ml|ga|cf|gq|zip|loan|in|co\.in|com|org|net|gov\.in|ly|one)(?:\/[^\s<>"{}|\\^`]*)?)/gi;

function isOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  const h = hostname.toLowerCase();
  return officialDomains.some((d) => h === d || h.endsWith('.' + d));
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(URL_EXTRACT_RE) || [];
  const cleaned = matches.map((m) => m.replace(/[.,;!?)\]]+$/, ''));
  return Array.from(new Set(cleaned)).slice(0, 12);
}

/**
 * Purely local URL structural analyzer.
 * NEVER fetches, opens, navigates, or downloads anything from the target URL.
 */
export function analyzeUrl(rawInput: string): UrlAnalysisResult {
  const rawUrl = rawInput.trim();
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `http://${rawUrl}`;
  const flags: UrlFlag[] = [];
  const limitations: string[] = [
    'Analysis is 100% local and structural only. Kadan Kavalan never opens, fetches, or executes the target URL.',
    'HTTPS presence alone does NOT verify legitimacy or ownership of a website.',
    'Redirect chains, live DNS/WHOIS records, and TLS certificate chains are not queried in offline mode.',
  ];

  let parsed: URL | null = null;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return {
      rawUrl,
      normalizedUrl,
      isValidSyntax: false,
      protocol: 'invalid',
      hostname: '',
      pathname: '',
      search: '',
      tld: '',
      subdomains: [],
      hasHttps: false,
      isIpAddress: false,
      isShortener: false,
      hasPunycodeOrUnicode: false,
      hasAtSymbol: rawUrl.includes('@'),
      encodedRatio: 0,
      suspiciousParams: [],
      riskScore: 30,
      riskLevel: 'INCONCLUSIVE',
      flags: [
        {
          code: 'INVALID_SYNTAX',
          severity: 'MEDIUM',
          weight: 20,
          title: { en: 'Malformed URL Syntax', ta: 'தவறான URL வடிவமைப்பு' },
          detail: {
            en: 'The submitted text could not be parsed as a standard web URL.',
            ta: 'உள்ளிடப்பட்ட இணைப்பு நிலையான இணைய முகவரியாகப் பிரிக்க முடியவில்லை.',
          },
        },
      ],
      limitations,
      analyzedAt: new Date().toISOString(),
      source: 'LOCAL_PARSER',
    };
  }

  const protocol = parsed.protocol.replace(':', '').toLowerCase();
  const hostname = parsed.hostname.toLowerCase();
  const hasHttps = protocol === 'https' && /^https:\/\//i.test(rawUrl);
  const parts = hostname.split('.').filter(Boolean);
  const tld = parts.length >= 2 ? parts[parts.length - 1] : '';
  const subdomains = parts.length > 2 ? parts.slice(0, -2) : [];
  const isIpAddress = IPV4_RE.test(hostname) || (hostname.includes(':') && IPV6_RE.test(hostname));
  const isShortener = URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(hostname.replace(/^www\./, ''));
  const hasPunycodeOrUnicode =
    hostname.includes('xn--') || /[^\x00-\x7F]/.test(rawUrl) || /[^\x00-\x7F]/.test(hostname);
  const hasAtSymbol = rawUrl.includes('@');
  const encodedMatches = rawUrl.match(/%[0-9a-fA-F]{2}/g) || [];
  const encodedRatio = rawUrl.length > 0 ? encodedMatches.length / Math.max(1, rawUrl.length / 3) : 0;

  // 1. Raw IP host
  if (isIpAddress) {
    flags.push({
      code: 'IP_ADDRESS_HOST',
      severity: 'HIGH',
      weight: 35,
      title: { en: 'Raw IP Address Instead of Domain', ta: 'டொமைனுக்குப் பதிலாக IP முகவரி' },
      detail: {
        en: `URL points directly to IP "${hostname}" rather than a registered institutional domain.`,
        ta: `அங்கீகரிக்கப்பட்ட டொமைனுக்குப் பதிலாக நேரடியாக "${hostname}" என்ற IP முகவரியை இணைப்பு சுட்டிக்காட்டுகிறது.`,
      },
    });
  }

  // 2. HTTP / unencrypted warning (balanced note)
  if (!hasHttps && !isShortener) {
    flags.push({
      code: 'NO_HTTPS',
      severity: 'MEDIUM',
      weight: 12,
      title: { en: 'No HTTPS Scheme Detected', ta: 'HTTPS பாதுகாப்பு இல்லை' },
      detail: {
        en: 'The URL uses unencrypted HTTP (or omits HTTPS). Note that even HTTPS does not prove a website is genuine.',
        ta: 'இணைப்பு பாதுகாப்பற்ற HTTP-ஐப் பயன்படுத்துகிறது. HTTPS இருந்தாலும் அது உண்மையான தளம் என்பதற்கான உத்தரவாதம் அல்ல.',
      },
    });
  }

  // 3. URL Shortener
  if (isShortener) {
    flags.push({
      code: 'URL_SHORTENER',
      severity: 'MEDIUM',
      weight: 22,
      title: { en: 'Shortened / Obfuscated Destination', ta: 'சுருக்கப்பட்ட / மறைக்கப்பட்ட இணைப்பு' },
      detail: {
        en: `Uses "${hostname}", which hides the real destination domain until opened.`,
        ta: `"${hostname}" போன்ற சுருக்கப்பட்ட சேவை உண்மையான இலக்கு டொமைனை மறைக்கிறது.`,
      },
    });
  }

  // 4. Risky/unusual TLD
  if (RISKY_TLDS.has(tld) && !isIpAddress) {
    flags.push({
      code: 'UNUSUAL_TLD',
      severity: 'MEDIUM',
      weight: 20,
      title: { en: `Unusual Domain Extension (.${tld})`, ta: `வழக்கத்திற்கு மாறான டொமைன் (.${tld})` },
      detail: {
        en: `Regulated Indian banks and NBFCs typically use .in, .co.in, .com, or .gov.in rather than .${tld}.`,
        ta: `இந்திய வங்கிகள் மற்றும் NBFC-கள் பொதுவாக .in, .co.in, .com அல்லது .gov.in டொமைன்களையே பயன்படுத்துகின்றன (.${tld} அல்ல).`,
      },
    });
  }

  // 5. Homograph / Punycode / Unicode risk
  if (hasPunycodeOrUnicode) {
    flags.push({
      code: 'HOMOGRAPH_PUNYCODE',
      severity: 'HIGH',
      weight: 28,
      title: { en: 'Punycode / Non-ASCII Character Risk', ta: 'Punycode / போலி எழுத்து ஆபத்து' },
      detail: {
        en: 'Domain or URL contains Punycode ("xn--") or non-ASCII Unicode characters, which can disguise lookalike domains.',
        ta: 'டொமைனில் Punycode ("xn--") அல்லது மாற்று எழுத்துகள் உள்ளன; இவை நம்பகமான பெயர்களைப் போல தோற்றமளிக்கப் பயன்படுத்தப்படலாம்.',
      },
    });
  }

  // 6. @ obfuscation
  if (hasAtSymbol) {
    flags.push({
      code: 'AT_SYMBOL_OBFUSCATION',
      severity: 'HIGH',
      weight: 28,
      title: { en: 'Misleading "@" Character in URL', ta: 'இணைப்பில் தவறாக வழிநடத்தும் "@" குறி' },
      detail: {
        en: 'Browsers ignore text before "@" in authority sections, allowing scammers to disguise the actual host.',
        ta: 'உலாவிகள் "@" குறிக்கு முன் உள்ள பகுதியைப் புறக்கணித்து வேறு இணையதளத்திற்கு அழைத்துச் செல்லக்கூடும்.',
      },
    });
  }

  // 7. Excessive subdomain nesting / deceptive brand prefix
  if (subdomains.length >= 2) {
    flags.push({
      code: 'EXCESSIVE_SUBDOMAINS',
      severity: 'MEDIUM',
      weight: 18,
      title: { en: 'Nested / Suspicious Subdomains', ta: 'சந்தேகத்திற்குரிய துணை டொமைன்கள்' },
      detail: {
        en: `Contains ${subdomains.length} subdomain levels (${subdomains.join('.')}). Verify the rightmost registered domain carefully.`,
        ta: `இதில் ${subdomains.length} துணை டொமைன் நிலைகள் (${subdomains.join('.')}) உள்ளன. வலதுபுற இறுதி டொமைனையே சரிபார்க்கவும்.`,
      },
    });
  }

  // 8. Brand lookalike / impersonation
  let lookalikeTarget: string | undefined;
  if (!isIpAddress && !isShortener) {
    const compactHost = hostname.replace(/[-_.]/g, '');
    for (const entry of PROTECTED_BRANDS) {
      if (isOfficialDomain(hostname, entry.officialDomains)) continue;
      if (hostname.includes(entry.brand) || compactHost.includes(entry.brand)) {
        lookalikeTarget = entry.brand.toUpperCase();
        flags.push({
          code: 'BRAND_LOOKALIKE',
          severity: 'HIGH',
          weight: 30,
          title: { en: `Possible ${lookalikeTarget} Lookalike Domain`, ta: `${lookalikeTarget} போலியான டொமைன் அபாயம்` },
          detail: {
            en: `Domain "${hostname}" mentions "${entry.brand}" but does not match official reference domains (${entry.officialDomains.join(', ')}).`,
            ta: `"${hostname}" டொமைனில் "${entry.brand}" பெயர் உள்ளது, ஆனால் அதிகாரப்பூர்வ டொமைனுடன் (${entry.officialDomains.join(', ')}) பொருந்தவில்லை.`,
          },
        });
        break;
      }
      // Check edit distance on primary SLD label against longer brands
      if (entry.brand.length >= 4 && parts.length >= 2) {
        const sld = parts[parts.length - 2].replace(/[^a-z0-9]/g, '');
        if (sld.length >= 4 && sld.length <= entry.brand.length + 2) {
          const dist = levenshteinDistance(sld, entry.brand);
          if (dist === 1) {
            lookalikeTarget = entry.brand.toUpperCase();
            flags.push({
              code: 'TYPOSQUAT_LOOKALIKE',
              severity: 'HIGH',
              weight: 28,
              title: { en: `Possible Typosquatting (${lookalikeTarget})`, ta: `எழுத்துப்பிழை போலி டொமைன் (${lookalikeTarget})` },
              detail: {
                en: `"${sld}" is very close to brand "${entry.brand}" (1-character edit). Double-check spelling carefully.`,
                ta: `"${sld}" என்ற பெயர் "${entry.brand}" பெயரை மிக நெருக்கமாகப் போலச் செய்கிறது.`,
              },
            });
            break;
          }
        }
      }
    }
  }

  // 9. Suspicious path (e.g. .apk download)
  if (/\.apk(\?|$)/i.test(parsed.pathname + parsed.search)) {
    flags.push({
      code: 'APK_DOWNLOAD',
      severity: 'CRITICAL',
      weight: 34,
      title: { en: 'Direct Android APK Download Link', ta: 'நேரடி APK பதிவிறக்க இணைப்பு' },
      detail: {
        en: 'Sideloading APK files outside official app stores carries high malware and spyware risk.',
        ta: 'அதிகாரப்பூர்வ ஆப் ஸ்டோருக்கு வெளியே APK கோப்புகளை நிறுவுவது தீவிர பாதுகாப்பு ஆபத்தாகும்.',
      },
    });
  }

  // 10. Suspicious query parameters
  const suspiciousParams: string[] = [];
  parsed.searchParams.forEach((value, key) => {
    const lk = key.toLowerCase();
    const lv = value.toLowerCase();
    if (SUSPICIOUS_PARAM_KEYS.has(lk) || /https?:\/\//i.test(value) || /otp|upi|pin|fee/i.test(lv)) {
      suspiciousParams.push(`${key}=${value.slice(0, 28)}`);
    }
  });
  if (suspiciousParams.length > 0) {
    flags.push({
      code: 'SUSPICIOUS_PARAMS',
      severity: 'MEDIUM',
      weight: 16,
      title: { en: 'Sensitive or Redirect URL Parameters', ta: 'சந்தேகத்திற்குரிய URL அளவுருக்கள்' },
      detail: {
        en: `Found parameters commonly used in phishing or open redirects: ${suspiciousParams.slice(0, 4).join(', ')}.`,
        ta: `மோசடி அல்லது திசைதிருப்பலுக்குப் பயன்படுத்தப்படும் அளவுருக்கள் உள்ளன: ${suspiciousParams.slice(0, 4).join(', ')}.`,
      },
    });
  }

  // 11. Heavy percent encoding
  if (encodedMatches.length >= 4 || encodedRatio > 0.35) {
    flags.push({
      code: 'HEAVY_ENCODING',
      severity: 'MEDIUM',
      weight: 14,
      title: { en: 'Excessive Percent-Encoding', ta: 'அதிக குறியீடாக்கப்பட்ட எழுத்துகள்' },
      detail: {
        en: `Detected ${encodedMatches.length} encoded byte sequences, which may conceal the real path or redirect target.`,
        ta: `உண்மையான பாதையை மறைக்கக்கூடிய ${encodedMatches.length} குறியீடாக்கப்பட்ட எழுத்துகள் கண்டறியப்பட்டன.`,
      },
    });
  }

  // 12. Non-standard port
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    flags.push({
      code: 'NON_STANDARD_PORT',
      severity: 'MEDIUM',
      weight: 15,
      title: { en: `Non-Standard Port (:${parsed.port})`, ta: `வழக்கத்திற்கு மாறான போர்ட் (:${parsed.port})` },
      detail: {
        en: 'Standard banking portals run on ports 80/443 rather than custom ports.',
        ta: 'அதிகாரப்பூர்வ வங்கி தளங்கள் வழக்கத்திற்கு மாறான போர்ட்களைப் பயன்படுத்துவதில்லை.',
      },
    });
  }

  // 13. Known official reference domain note (do NOT claim 100% safe, just note match)
  const officialMatch = PROTECTED_BRANDS.find((b) => isOfficialDomain(hostname, b.officialDomains));
  if (officialMatch && flags.length === 0) {
    limitations.push(
      `Hostname matches local reference domain for ${officialMatch.brand.toUpperCase()}, but always verify the page context and never rely on link text alone.`
    );
  }

  // Aggregate without exceeding 100
  const rawScore = flags.reduce((acc, f) => acc + f.weight, 0);
  const riskScore = Math.min(100, rawScore);
  const riskLevel: RiskLevel =
    riskScore >= 50 ? 'HIGH RISK' : riskScore >= 20 ? 'MEDIUM RISK' : 'LOW RISK';

  return {
    rawUrl,
    normalizedUrl,
    isValidSyntax: true,
    protocol,
    hostname,
    pathname: parsed.pathname,
    search: parsed.search,
    tld,
    subdomains,
    hasHttps,
    isIpAddress,
    isShortener,
    hasPunycodeOrUnicode,
    hasAtSymbol,
    encodedRatio: Number(encodedRatio.toFixed(2)),
    lookalikeTarget,
    suspiciousParams,
    riskScore,
    riskLevel,
    flags,
    limitations,
    analyzedAt: new Date().toISOString(),
    source: 'LOCAL_PARSER',
  };
}
