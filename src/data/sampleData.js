export const SAMPLE_MESSAGES = [
  {
    id: 'sample_1',
    label: 'Sample 1 – Suspicious Investment',
    tag: 'High-Risk Pattern',
    text: 'Invest ₹5,000 today and receive ₹25,000 within 7 days! Guaranteed returns. Limited slots available. Join our VIP Telegram group now.',
  },
  {
    id: 'sample_2',
    label: 'Sample 2 – Suspicious Payment Request',
    tag: 'Advance-Fee Pattern',
    text: 'Double your investment in 48 hours. Pay the registration fee now to unlock your guaranteed profit.',
  },
  {
    id: 'sample_3',
    label: 'Sample 3 – Legitimate Investment Info',
    tag: 'Market-Risk Disclosure',
    text: 'Investments in mutual funds are subject to market risks. Please read the scheme documents before investing.',
  },
];

export const SAMPLE_URLS = [
  {
    id: 'url_sample_1',
    label: 'Illustrative Safe Domain',
    tag: 'Standard Structure',
    url: 'https://example.com/mutual-funds/disclosure',
  },
  {
    id: 'url_sample_2',
    label: 'Fabricated Typosquatting URL',
    tag: 'Lookalike Pattern',
    url: 'http://zer0dha-vip-returns.xyz/claim-profit?token=vip99',
  },
  {
    id: 'url_sample_3',
    label: 'Fabricated IP & Redirect URL',
    tag: 'IP / Obfuscated',
    url: 'http://198.51.100.24:8080/login/kyc-update?redirect=upi',
  },
  {
    id: 'url_sample_4',
    label: 'Shortened Link Example',
    tag: 'Shortener Warning',
    url: 'https://bit.ly/vip-crypto-bonus',
  },
];

export const REPORT_CATEGORIES = [
  'Suspicious Investment Message',
  'Suspicious Website URL',
  'Suspicious Social Media Account',
  'Fake Investment Application',
];

export const REPORT_STATUSES = ['Pending', 'Under Review', 'Resolved', 'Rejected'];

export const FEEDBACK_CATEGORIES = [
  'Legitimate Financial / Educational Content',
  'Official Regulated Domain Flagged',
  'Context / Negation Misunderstood',
  'Score Too High for Benign Message',
  'Other',
];

export const FEEDBACK_STATUSES = ['New', 'Reviewed', 'Acknowledged', 'Dismissed'];

export const ARTICLE_CATEGORIES = [
  'Investment Fraud',
  'Trading Apps & Links',
  'Social Media Scams',
  'Impersonation & Phishing',
];

export const SCAM_AWARENESS_TOPICS = [
  {
    id: 'fake_investment_schemes',
    title: 'Fake Investment Schemes',
    category: 'Investment Fraud',
    badge: 'High Prevalence',
    published: true,
    whatItIs:
      'Fraudulent schemes promoted on social media that pretend to pool funds into high-yield stocks, gold, or crypto projects.',
    howItWorks:
      'Scammers showcase fabricated profit dashboards or fake testimonials, collect deposits via UPI or bank transfers, and vanish once deposits grow.',
    warningSigns: [
      'Unregistered entities without a verifiable SEBI or RBI registration number.',
      'Pressure to transfer funds quickly to personal bank accounts or unknown UPI IDs.',
      'No audited track record or official offer documents.',
    ],
    protection: [
      'Verify any investment firm or advisor on the official SEBI intermediary portal before sending money.',
      'Never invest based solely on Instagram reels, DMs, or forwarded messages.',
    ],
  },
  {
    id: 'guaranteed_return_fraud',
    title: 'Guaranteed-Return Fraud',
    category: 'Investment Fraud',
    badge: 'Classic Red Flag',
    published: true,
    whatItIs:
      'Offers promising fixed, risk-free, or extraordinarily high daily/weekly returns from market-linked trading.',
    howItWorks:
      'Victims are lured with promises like "₹5,000 turns into ₹25,000 in 7 days" or "20% weekly guaranteed profit". Early small payouts may be made to build trust before stealing larger sums.',
    warningSigns: [
      'Words like "100% guaranteed", "risk-free profit", or "assured daily payout".',
      'Claims of doubling or tripling money within hours or days.',
      'Zero mention of market risks or potential capital loss.',
    ],
    protection: [
      'Remember that high returns always carry high risk—market investments never guarantee fixed high profits.',
      'Treat any "double your money" promise as an immediate scam indicator.',
    ],
  },
  {
    id: 'ponzi_pyramid_schemes',
    title: 'Ponzi and Pyramid Schemes',
    category: 'Investment Fraud',
    badge: 'Structural Fraud',
    published: true,
    whatItIs:
      'Illegal money-circulation models where payouts to earlier participants come from new recruits’ deposits rather than real business profits.',
    howItWorks:
      'Participants are promised bonuses for recruiting friends and family into tiers or "levels". When new recruitment slows down, the scheme collapses and most participants lose their money.',
    warningSigns: [
      'Heavy emphasis on recruiting new members to earn commissions.',
      'Vague explanations of how profits are actually generated.',
      'Bonus tiers, "referral ranks", or lock-in rules preventing withdrawals.',
    ],
    protection: [
      'Avoid programs where income depends primarily on bringing in new investors.',
      'Do not invite friends or relatives into unverified investment circles.',
    ],
  },
  {
    id: 'fake_trading_apps',
    title: 'Fake Trading Applications',
    category: 'Trading Apps & Links',
    badge: 'Technical Deception',
    published: true,
    whatItIs:
      'Cloned or malicious trading apps distributed via APK links or lookalike store listings that display simulated market charts and fake wallet balances.',
    howItWorks:
      'The app shows your "profits" climbing rapidly to convince you to deposit more capital. When you attempt to withdraw, the platform demands upfront "taxes" or "unlock fees" and blocks your account.',
    warningSigns: [
      'App download links sent as `.apk` files over WhatsApp or Telegram.',
      'Requests for advance withdrawal fees, clearance charges, or "margin top-ups".',
      'App name slightly misspells a well-known broker or lacks verified developer details.',
    ],
    protection: [
      'Install brokerage apps strictly from official Google Play / Apple App Store listings linked from the broker’s official website.',
      'Never pay a separate fee to unlock a withdrawal.',
    ],
  },
  {
    id: 'telegram_investment_scams',
    title: 'Telegram Investment Scams',
    category: 'Social Media Scams',
    badge: 'Social Channel',
    published: true,
    whatItIs:
      'Fraudulent "VIP Signal", "Crypto Pump", or "Account Handling" channels operating on Telegram.',
    howItWorks:
      'Ads on social media redirect users to a Telegram channel filled with scripted bots posting fake payout screenshots. Admins message members privately offering "managed trading" for an upfront deposit.',
    warningSigns: [
      'Anonymous admins using disposable usernames or stolen profile photos.',
      'Constant screenshots of luxury lifestyles and "client payout receipts".',
      'Disabled comments or curated reactions where only positive messages appear.',
    ],
    protection: [
      'Disable unsolicited group-add permissions in Telegram privacy settings.',
      'Never hand over capital or account access to Telegram "account managers".',
    ],
  },
  {
    id: 'whatsapp_investment_fraud',
    title: 'WhatsApp Investment Fraud',
    category: 'Social Media Scams',
    badge: 'Social Channel',
    published: true,
    whatItIs:
      'Fake "Institutional Stock Mentoring" or "Block Trade VIP" WhatsApp groups run by impersonators.',
    howItWorks:
      'Users are added without consent into groups led by a fake "Professor" and "Assistant". Multiple accomplice numbers praise the tips daily to pressure victims into installing a fake trading app.',
    warningSigns: [
      'Being added unexpectedly to a stock-tip or IPO-allotment WhatsApp group.',
      'Claims of "institutional upper-circuit access" or discounted IPO quotas.',
      'Multiple group members aggressively endorsing the same unknown trading link.',
    ],
    protection: [
      'Exit and report unknown investment WhatsApp groups immediately.',
      'Set WhatsApp Group Privacy to "My Contacts" so strangers cannot add you.',
    ],
  },
  {
    id: 'fake_celebrity_endorsements',
    title: 'Fake Celebrity & Influencer Endorsements',
    category: 'Social Media Scams',
    badge: 'Deepfake & Ads',
    published: true,
    whatItIs:
      'Doctored videos, deepfake voiceovers, or fabricated news articles claiming celebrities, business leaders, or TV anchors endorse a secret trading platform.',
    howItWorks:
      'Paid social ads mimic major news portals and show fake interviews urging viewers to invest a small amount immediately before the platform "closes registrations".',
    warningSigns: [
      'Sponsored ads linking to strange, unrelated domains that look like news articles.',
      'Lip-sync mismatches or robotic audio in video endorsements.',
      'Claims of a "government-backed" or "banned secret app" that made someone rich overnight.',
    ],
    protection: [
      'Verify news stories directly on the official website of the publication.',
      'Assume any celebrity-endorsed "get-rich-quick" ad on social feeds is fraudulent.',
    ],
  },
  {
    id: 'phishing_links',
    title: 'Phishing & Lookalike Links',
    category: 'Impersonation & Phishing',
    badge: 'Credential Theft',
    published: true,
    whatItIs:
      'Deceptive URLs crafted to look like genuine banks, brokerages, or KYC portals in order to steal logins, OTPs, or UPI authorizations.',
    howItWorks:
      'Victims receive an urgent message about account suspension, bonus rewards, or KYC expiry with a lookalike link (e.g., replacing "o" with "0" or using `.xyz` domains).',
    warningSigns: [
      'Misspelled brand names, extra hyphens, or unusual TLDs like `.xyz`, `.top`, `.click`.',
      'Shortened URLs hiding the real destination in financial alerts.',
      'Pages immediately asking for OTPs, ATM PINs, CVVs, or netbanking passwords.',
    ],
    protection: [
      'Inspect the root domain carefully or scan suspicious links in ScamShield before trusting them.',
      'Bookmark official banking and brokerage portals instead of clicking links from SMS or chat.',
    ],
  },
  {
    id: 'institution_impersonation',
    title: 'Financial Institution Impersonation',
    category: 'Impersonation & Phishing',
    badge: 'Authority Abuse',
    published: true,
    whatItIs:
      'Scammers posing as officials from SEBI, RBI, NSE, BSE, banks, or major brokerages using forged certificates and official logos.',
    howItWorks:
      'Fraudsters send fake PDF "SEBI approval letters" or "RBI tax clearance notices" to convince victims that a scam platform is regulated—or to demand a "compliance fee" before releasing funds.',
    warningSigns: [
      'PDF certificates sent directly over WhatsApp or Telegram.',
      'Demands to pay "RBI clearance charges" or "SEBI verification fees" to personal accounts.',
      'Communication from free email addresses or personal mobile numbers.',
    ],
    protection: [
      'Neither SEBI nor RBI collects taxes, clearance fees, or deposits from individual investors via chat.',
      'Contact your bank or regulator using numbers published on their official `.gov.in` / `.org.in` / official bank website.',
    ],
  },
];

export const INDIA_CYBERCRIME_GUIDANCE = {
  portalUrl: 'https://cybercrime.gov.in/',
  helpline: '1930',
  steps: [
    {
      stepNumber: 1,
      title: 'Contact Your Bank or Payment Provider Immediately',
      detail:
        'Call your bank’s official fraud helpline, UPI app support, or card issuer right away to freeze compromised accounts/cards and raise an urgent dispute or chargeback request.',
    },
    {
      stepNumber: 2,
      title: 'Call the National Cybercrime Helpline (1930) Promptly',
      detail:
        'If money has already been transferred, dial 1930 as quickly as possible (especially within the "golden hour"). Early reporting helps authorities flag and attempt to freeze fraudulent beneficiary accounts.',
    },
    {
      stepNumber: 3,
      title: 'Submit a Complaint on the Official Cybercrime Portal',
      detail:
        'File a formal financial cyber-fraud complaint directly on https://cybercrime.gov.in/ with transaction IDs, dates, amounts, and suspect identifiers.',
    },
    {
      stepNumber: 4,
      title: 'Preserve All Evidence Safely',
      detail:
        'Save screenshots of chat conversations, UPI/bank transaction UTR numbers, payment receipts, scammer phone numbers, social media profile URLs, and website links without altering them.',
    },
    {
      stepNumber: 5,
      title: 'Stop All Further Payments & Protect Credentials',
      detail:
        'Do not pay any "tax", "unlock fee", or "recovery fee" to get your money back—that is a secondary scam. Immediately change passwords, revoke suspicious remote-access apps, and never share OTPs or PINs.',
    },
  ],
};
