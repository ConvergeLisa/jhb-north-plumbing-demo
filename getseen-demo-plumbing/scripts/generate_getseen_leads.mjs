import { ApifyClient } from 'apify-client';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';

dotenv.config();

const APIFY_TOKEN = process.env.APIFY_TOKEN;

if (!APIFY_TOKEN) {
  throw new Error('APIFY_TOKEN is missing in environment variables.');
}

const CITIES = ['Johannesburg', 'Pretoria', 'Cape Town', 'Durban'];
const BUSINESS_TYPES = [
  'Plumbers',
  'Electricians',
  'Dentists',
  'Beauty salons',
  'Guesthouses',
  'Removal companies',
  'Security companies',
  'Attorneys',
  'Accountants',
  'Construction companies',
  'Local clinics',
  'Car repair shops',
];

const client = new ApifyClient({ token: APIFY_TOKEN });

function compact(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function pickEmail(place) {
  const direct = compact(place.email || place.emails?.[0] || '');
  if (direct) {
    return direct;
  }
  const source = [
    ...(Array.isArray(place.additionalInfo) ? place.additionalInfo : []),
    ...(Array.isArray(place.contacts) ? place.contacts : []),
  ].join(' ');
  const found = source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);
  return found ? found[0] : '';
}

function cityFromAddress(address = '') {
  const lower = String(address || '').toLowerCase();
  return CITIES.find((city) => lower.includes(city.toLowerCase())) || '';
}

function toCsvCell(value) {
  const raw = value == null ? '' : String(value);
  const escaped = raw.replaceAll('"', '""');
  return `"${escaped}"`;
}

function safeDomain(url) {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

function isHighValueService(category = '') {
  const highValue = [
    'plumber',
    'electrician',
    'dentist',
    'beauty',
    'guest house',
    'guesthouse',
    'removal',
    'security',
    'attorney',
    'law',
    'accountant',
    'construction',
    'clinic',
    'car repair',
    'auto repair',
  ];
  const lower = category.toLowerCase();
  return highValue.some((token) => lower.includes(token));
}

function hasUrgentBuyerIntent(category = '') {
  const urgent = [
    'plumber',
    'electrician',
    'dentist',
    'clinic',
    'security',
    'attorney',
    'removal',
    'car repair',
    'auto repair',
  ];
  const lower = category.toLowerCase();
  return urgent.some((token) => lower.includes(token));
}

function detectFranchiseOrChain(name, websiteDomain, sameDomainCount) {
  const lowerName = (name || '').toLowerCase();
  const nameSignals = ['branches', 'group', 'franchise', 'holdings', 'national', 'corporate', 'pty ltd group'];
  const domainSignals = ['franchise', 'group', 'national', 'corporate', 'holdings'];
  const nameHit = nameSignals.some((x) => lowerName.includes(x));
  const domainHit = domainSignals.some((x) => websiteDomain.includes(x));
  const duplicateDomain = sameDomainCount >= 3;
  return {
    isLikelyChain: nameHit || domainHit || duplicateDomain,
    chainReasons: [
      ...(nameHit ? ['Chain/franchise keyword in business name'] : []),
      ...(domainHit ? ['Centralized brand-style website domain'] : []),
      ...(duplicateDomain ? ['Same website appears across multiple listings'] : []),
    ],
  };
}

async function scrapePlaces() {
  const existingRunId = process.env.APIFY_RUN_ID;
  if (existingRunId) {
    const existingRun = await client.run(existingRunId).get();
    const fromExisting = await client.dataset(existingRun.defaultDatasetId).listItems({ limit: 500 });
    return fromExisting.items || [];
  }

  const searchStringsArray = CITIES.flatMap((city) =>
    BUSINESS_TYPES.map((type) => `${type} in ${city}, South Africa`)
  );

  const input = {
    searchStringsArray,
    maxCrawledPlacesPerSearch: 6,
    language: 'en',
    countryCode: 'za',
    exportPlaceUrls: false,
    scrapeContacts: true,
    includeOpeningHours: true,
    includeWebResults: false,
  };

  const run = await client.actor('compass/crawler-google-places').call(input, {
    waitSecs: 1800,
  });

  const { items } = await client.dataset(run.defaultDatasetId).listItems({ limit: 500 });
  return items || [];
}

async function assessWebsite(websiteUrl) {
  const issues = [];
  const signals = {
    outdated: false,
    poorMobile: false,
    noCta: false,
    whatsapp: false,
    noBookingForm: true,
    noQuoteForm: true,
    weakMessaging: false,
    slowLoad: false,
    hasSocial: false,
    clearServices: false,
    easyContact: false,
    https: websiteUrl.startsWith('https://'),
    hasTelLink: false,
    hasMailtoLink: false,
    hasAnyForm: false,
    oldWpTheme: false,
    oldCopyright: false,
    websiteByFooter: false,
    polishedSite: false,
  };
  let detectedEmail = '';
  let socialLinks = [];

  if (!websiteUrl) {
    return { issues: ['No website'], signals, detectedEmail, socialLinks };
  }

  const started = Date.now();
  let html = '';
  try {
    const response = await fetch(websiteUrl, {
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; GetSeenLeadBot/1.0)' },
    });
    html = await response.text();
    const elapsed = Date.now() - started;
    signals.slowLoad = elapsed > 3500;
    if (signals.slowLoad) {
      issues.push('Slow homepage response');
    }
    if (!response.url.startsWith('https://')) {
      signals.https = false;
      issues.push('No HTTPS');
    }
  } catch {
    issues.push('Website not reachable');
    signals.outdated = true;
    signals.poorMobile = true;
    signals.noCta = true;
    signals.weakMessaging = true;
    return { issues, signals, detectedEmail, socialLinks };
  }

  const lower = html.toLowerCase();
  const currentYear = new Date().getFullYear();
  const hasViewport = lower.includes('name="viewport"') || lower.includes("name='viewport'");
  const hasWhatsapp = lower.includes('wa.me') || lower.includes('whatsapp');
  const hasBooking = /book(ing)?|schedule|appointment/.test(lower);
  const hasQuote = /request\s+a?\s*quote|get\s+a?\s*quote|free quote|estimate/.test(lower);
  const hasCta = /call now|contact us|get quote|book now|request quote|make an appointment|call us|enquire|enquiry|whatsapp us/.test(lower);
  const hasServices = /services|what we do|our work|treatment|repairs|installations/.test(lower);
  const hasContact = /tel:|mailto:|contact us|phone|address/.test(lower);
  const hasSocial = /facebook\.com|instagram\.com|linkedin\.com|x\.com|tiktok\.com/.test(lower);
  const hasTelLink = lower.includes('tel:');
  const hasMailtoLink = lower.includes('mailto:');
  const hasAnyForm = /<form[\s>]/.test(lower);
  const emailMatches = lower.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || [];
  detectedEmail = emailMatches[0] || '';
  const socialMatches = Array.from(
    new Set(
      (lower.match(/https?:\/\/(?:www\.)?(?:facebook|instagram|linkedin|x|tiktok)\.com\/[^"'\s<)]+/g) || [])
        .map((x) => x.replace(/&amp;/g, '&'))
    )
  );
  socialLinks = socialMatches;

  const outdatedMarkers = [
    'marquee',
    'font face=',
    'table layout',
    'frameset',
    'jquery-1.',
    'wp-content/themes/twentyten',
    'wp-content/themes/twentyeleven',
    'wp-content/themes/twentytwelve',
    'wp-content/themes/twentythirteen',
  ];
  const outdated = outdatedMarkers.some((marker) => lower.includes(marker));
  const oldWpTheme = /wp-content\/themes\/twenty(ten|eleven|twelve|thirteen|fourteen)/.test(lower);
  const yearMatches = [...lower.matchAll(/copyright[^0-9]{0,12}(20\d{2})/g)].map((m) => Number(m[1]));
  const latestCopyright = yearMatches.length ? Math.max(...yearMatches) : null;
  const oldCopyright = latestCopyright != null && latestCopyright < 2022;
  const websiteByFooter = /website by|site by|designed by|powered by/.test(lower);
  const polishedIndicators = [
    hasViewport,
    hasWhatsapp || hasTelLink,
    hasCta,
    hasAnyForm || hasQuote || hasBooking,
    hasServices,
    hasContact || hasTelLink || hasMailtoLink,
    !outdated,
    !oldCopyright,
  ];
  const polishedSite = polishedIndicators.filter(Boolean).length >= 7;

  if (!hasViewport) {
    signals.poorMobile = true;
    issues.push('Likely poor mobile experience');
  }
  if (!hasCta) {
    signals.noCta = true;
    issues.push('No clear call-to-action');
  }
  if (outdated) {
    signals.outdated = true;
    issues.push('Outdated design patterns');
  }
  if (!hasBooking) {
    signals.noBookingForm = true;
    issues.push('No booking flow');
  } else {
    signals.noBookingForm = false;
  }
  if (!hasQuote) {
    signals.noQuoteForm = true;
    issues.push('No quote/request form');
  } else {
    signals.noQuoteForm = false;
  }
  if (!hasServices) {
    signals.clearServices = false;
    issues.push('Services not clearly explained');
  } else {
    signals.clearServices = true;
  }
  if (!hasContact) {
    signals.easyContact = false;
    issues.push('Contact details hard to find');
  } else {
    signals.easyContact = true;
  }
  if (!hasServices || !hasCta) {
    signals.weakMessaging = true;
    issues.push('Weak homepage messaging');
  }
  signals.whatsapp = hasWhatsapp;
  signals.hasSocial = hasSocial;
  signals.hasTelLink = hasTelLink;
  signals.hasMailtoLink = hasMailtoLink;
  signals.hasAnyForm = hasAnyForm;
  signals.oldWpTheme = oldWpTheme;
  signals.oldCopyright = oldCopyright;
  signals.websiteByFooter = websiteByFooter;
  signals.polishedSite = polishedSite;
  if (!hasWhatsapp) {
    issues.push('No WhatsApp button');
  }
  if (!hasSocial) {
    issues.push('No active social links');
  }
  if (oldWpTheme) {
    issues.push('Legacy WordPress theme markers');
  }
  if (oldCopyright) {
    issues.push('Outdated copyright year');
  }

  return { issues: [...new Set(issues)], signals, detectedEmail, socialLinks };
}

function websiteWeaknessScore(signals) {
  let score = 0;
  if (signals.noCta) score += 8;
  if (!signals.whatsapp) score += 7;
  if (signals.poorMobile) score += 8;
  if (signals.outdated || signals.oldWpTheme || signals.oldCopyright) score += 8;
  if (signals.noBookingForm || signals.noQuoteForm || !signals.hasAnyForm) score += 5;
  if (!signals.clearServices || signals.weakMessaging) score += 4;
  return Math.min(score, 40);
}

function businessStrengthScore({ rating, reviews, category, phone, email, socials }) {
  let score = 0;
  if (rating >= 4.0 && rating <= 4.7) score += 10;
  if (reviews >= 20 && reviews <= 150) score += 10;
  if (isHighValueService(category)) score += 5;
  if (phone) score += 3;
  if (email || socials.length > 0) score += 2;
  return Math.min(score, 30);
}

function redesignOpportunityScore({ businessStrength, websiteWeakness, website, category, hasOutreachAngle }) {
  let score = 0;
  if (businessStrength >= 18 && websiteWeakness >= 18) score += 15;
  if (website && websiteWeakness >= 12) score += 5;
  if (hasUrgentBuyerIntent(category)) score += 5;
  if (hasOutreachAngle) score += 5;
  return Math.min(score, 30);
}

function priorityFromScore(score) {
  if (score >= 90) return '🔥 Hot lead';
  if (score >= 75) return 'Strong lead';
  if (score >= 60) return 'Worth testing';
  return 'Low priority';
}

function reasonToTarget(lead) {
  if (lead.targetFit === 'Avoid') {
    if (lead.franchiseFlag) {
      return 'Likely low priority: strong brand presence and centrally managed web presence.';
    }
    if (lead.polishedSite) {
      return 'Likely low priority: strong brand presence and polished website.';
    }
    return 'Avoid: weak reputation or limited redesign upside.';
  }
  if (lead.websiteIssues.includes('No clear call-to-action') || lead.websiteIssues.includes('No WhatsApp button')) {
    return 'Strong local reviews, but homepage has no clear call-to-action or WhatsApp path.';
  }
  if (lead.websiteIssues.includes('Likely poor mobile experience') || lead.websiteIssues.includes('Weak homepage messaging')) {
    return 'Good reputation, but mobile/conversion signals are weak.';
  }
  return 'Website exists, but quote/contact journey is not obvious.';
}

function outreachAngle(lead) {
  if (lead.websiteIssues.includes('No clear call-to-action') || lead.websiteIssues.includes('No WhatsApp button')) {
    return 'You’ve already built strong local trust through reviews — the opportunity is making the website convert more of that trust into calls and WhatsApp enquiries.';
  }
  if (lead.websiteIssues.includes('No quote/request form') || lead.websiteIssues.includes('No booking flow')) {
    return 'Your business looks credible, but the website could make it easier for customers to request a quote quickly.';
  }
  return 'This looks like a good business where a sharper landing page could turn more visitors into enquiries.';
}

function targetFitLabel({ rating, reviews, website, websiteWeakness, franchiseFlag, polishedSite }) {
  if (rating < 3.8 || franchiseFlag || polishedSite) return 'Avoid';
  if (rating >= 4.8 && reviews >= 200 && websiteWeakness < 18) return 'Low Priority';
  if (rating >= 4.0 && rating <= 4.7 && reviews >= 20 && reviews <= 150 && website && websiteWeakness >= 18) {
    return 'Ideal Target';
  }
  if (website && websiteWeakness >= 25) return 'Easy Win';
  return 'Low Priority';
}

async function main() {
  const places = await scrapePlaces();

  const deduped = new Map();
  for (const place of places) {
    const name = compact(place.title || place.name);
    const website = compact(place.website || place.url);
    const key = `${name.toLowerCase()}|${website.toLowerCase()}`;
    if (name && !deduped.has(key)) {
      deduped.set(key, place);
    }
  }

  const domainCounts = new Map();
  for (const place of deduped.values()) {
    const website = compact(place.website || place.url);
    const domain = safeDomain(website);
    if (!domain) continue;
    domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
  }

  const scoredLeads = [];
  for (const place of deduped.values()) {
    const website = compact(place.website || place.url);
    const rating = Number(place.totalScore || place.rating || 0);
    const reviews = Number(place.reviewsCount || place.reviews || 0);
    const phone = compact(place.phone || place.phoneUnformatted || '');
    let email = pickEmail(place);
    const city = cityFromAddress(place.address || place.location || '') || compact(place.city || '');
    const category = compact(place.categoryName || place.category || '');
    const businessName = compact(place.title || place.name);
    const websiteDomain = safeDomain(website);
    const sameDomainCount = domainCounts.get(websiteDomain) || 0;
    let socials = Array.isArray(place.socialUrls)
      ? place.socialUrls.filter(Boolean)
      : [];

    if (!website && !(reviews >= 80 && phone)) {
      continue;
    }

    const { issues, signals, detectedEmail, socialLinks } = await assessWebsite(website);
    if (!email && detectedEmail) {
      email = detectedEmail;
    }
    if (socialLinks.length) {
      socials = [...new Set([...socials, ...socialLinks])];
    }
    const websiteIssues = issues.join('; ');
    const { isLikelyChain, chainReasons } = detectFranchiseOrChain(
      businessName,
      websiteDomain,
      sameDomainCount
    );

    const businessStrength = businessStrengthScore({
      rating,
      reviews,
      category,
      phone,
      email,
      socials,
    });
    const websiteWeakness = websiteWeaknessScore(signals);
    const provisionalAngle = outreachAngle({
      websiteIssues,
    });
    const redesignOpportunity = redesignOpportunityScore({
      businessStrength,
      websiteWeakness,
      website,
      category,
      hasOutreachAngle: Boolean(provisionalAngle),
    });
    let score = businessStrength + websiteWeakness + redesignOpportunity;
    if (score > 100) score = 100;
    const polishedSite = signals.polishedSite && websiteWeakness < 18;
    const targetFit = targetFitLabel({
      rating,
      reviews,
      website,
      websiteWeakness,
      franchiseFlag: isLikelyChain,
      polishedSite,
    });

    scoredLeads.push({
      businessName,
      category,
      city: city || 'South Africa',
      website,
      phone,
      email,
      openingHours: Array.isArray(place.openingHours)
        ? place.openingHours.map((x) => `${x.day}: ${x.hours}`).join(' | ')
        : '',
      googleMapsUrl: compact(place.url || ''),
      socialLinks: socials.join(' | '),
      googleRating: rating || '',
      reviews: reviews || '',
      websiteIssues,
      websiteWeaknessScore: websiteWeakness,
      businessStrengthScore: businessStrength,
      redesignOpportunityScore: redesignOpportunity,
      targetFit,
      franchiseFlag: isLikelyChain,
      polishedSite,
      reasonToTarget: '',
      score,
      priority: priorityFromScore(score),
      outreachAngle: provisionalAngle,
      suggestedAngle: provisionalAngle,
      chainReasons: chainReasons.join('; '),
    });
  }

  const eligible = scoredLeads
    .filter((lead) => lead.website || (lead.reviews >= 50 && lead.phone))
    .sort((a, b) => b.score - a.score)
    .slice(0, 200)
    .map((lead, index) => ({
      rank: index + 1,
      ...lead,
      reasonToTarget: reasonToTarget(lead),
      outreachAngle: outreachAngle(lead),
      suggestedAngle: outreachAngle(lead),
    }));

  const headers = [
    'Rank',
    'Business Name',
    'Category',
    'City',
    'Website',
    'Phone',
    'Email',
    'Google Rating',
    'Reviews',
    'Opening Hours',
    'Google Maps URL',
    'Social Links',
    'Website Issues',
    'Target Fit',
    'Reason To Target',
    'Website Weakness Score',
    'Business Strength Score',
    'Redesign Opportunity Score',
    'Score',
    'Priority',
    'Outreach Angle',
    'Suggested Angle',
  ];

  const lines = [headers.map(toCsvCell).join(',')];
  for (const lead of eligible) {
    lines.push(
      [
        lead.rank,
        lead.businessName,
        lead.category,
        lead.city,
        lead.website,
        lead.phone,
        lead.email,
        lead.googleRating,
        lead.reviews,
        lead.openingHours,
        lead.googleMapsUrl,
        lead.socialLinks,
        lead.websiteIssues,
        lead.targetFit,
        lead.reasonToTarget,
        lead.websiteWeaknessScore,
        lead.businessStrengthScore,
        lead.redesignOpportunityScore,
        lead.score,
        lead.priority,
        lead.outreachAngle,
        lead.suggestedAngle,
      ]
        .map(toCsvCell)
        .join(',')
    );
  }

  await fs.writeFile('getseen_leads_scored.csv', lines.join('\n'), 'utf8');
  const priorityTargets = eligible.filter(
    (lead) =>
      lead.score >= 75 &&
      (lead.priority === '🔥 Hot lead' || lead.priority === 'Strong lead') &&
      (lead.targetFit === 'Ideal Target' || lead.targetFit === 'Easy Win')
  );
  const priorityLines = [headers.map(toCsvCell).join(',')];
  for (const lead of priorityTargets) {
    priorityLines.push(
      [
        lead.rank,
        lead.businessName,
        lead.category,
        lead.city,
        lead.website,
        lead.phone,
        lead.email,
        lead.googleRating,
        lead.reviews,
        lead.openingHours,
        lead.googleMapsUrl,
        lead.socialLinks,
        lead.websiteIssues,
        lead.targetFit,
        lead.reasonToTarget,
        lead.websiteWeaknessScore,
        lead.businessStrengthScore,
        lead.redesignOpportunityScore,
        lead.score,
        lead.priority,
        lead.outreachAngle,
        lead.suggestedAngle,
      ]
        .map(toCsvCell)
        .join(',')
    );
  }
  await fs.writeFile('getseen_priority_targets.csv', priorityLines.join('\n'), 'utf8');

  console.log(`Generated getseen_leads_scored.csv with ${eligible.length} leads.`);
  console.log(`Generated getseen_priority_targets.csv with ${priorityTargets.length} leads.`);
  console.log('Top 10 leads by score:');
  for (const lead of eligible.slice(0, 10)) {
    console.log(
      `- ${lead.businessName} | ${lead.score} | ${lead.priority} | ${lead.targetFit} | rating ${lead.googleRating} (${lead.reviews} reviews)`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
