/**
 * EMEA Compliance MCP Server v1.0
 * By Elisabeth Hitz — 5+ years EMEA enterprise sales at Deel ($12B), Autodesk, Criteo, Red Points
 *
 * The only MCP server purpose-built for AI agents selling into Europe.
 * Country-specific buyer psychology, GDPR-compliant outreach, EOR objection handlers.
 *
 * Deploy: apify push
 * Test locally: npx ts-node src/main.ts
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// ===========================================
// COUNTRY BRIEFS — Buyer psychology, sales cycle, what works/kills
// ===========================================

const COUNTRY_BRIEFS = {
  uk: {
    market: "United Kingdom",
    flag: "🇬🇧",
    buyer_psychology: "Analytical and skeptical of hype. Respond to data and specificity, not enthusiasm. Politely directness is preferred.",
    communication_style: "Direct but professional. Get to the point. Respect their time.",
    what_works: [
      "Concrete ROI with specific numbers",
      "Case studies from recognized brands",
      "Clear value propositions with British understatement",
      "Respecting time — keep meetings to 20-30 min",
      "British spelling (colour, organisation, optimise)",
      "Dry humor — earnestness reads as American"
    ],
    what_kills_deals: [
      "Overselling or superlatives ('amazing', 'incredible', 'game-changing')",
      "Aggressive multi-touch follow-up — feels desperate",
      "Vague pitches without specifics",
      "American spelling and idioms",
      "Showing up late or going over time",
      "Treating them like Americans"
    ],
    sales_cycle: "2-4 weeks SMB, 6-12 weeks enterprise. Faster in London tech.",
    decision_makers: "Founder/CEO at <30 employees. VP Sales/CRO at 50+. Multi-stakeholder above 200 employees.",
    compliance_note: "UK GDPR (separate from EU GDPR post-Brexit). B2B cold email legal under legitimate interest, must include opt-out.",
    culture_note: "Brits appreciate self-deprecation and dry humor. Don't oversell. Quality > volume in all comms.",
    optimal_outreach_times: "Tuesday-Thursday, 9:30am-11am or 2pm-4pm UK time. Avoid Friday after 3pm.",
    seasonal_warnings: "August is half-empty, school holidays slow down responses. Mid-Dec to mid-Jan dead."
  },
  ireland: {
    market: "Ireland",
    flag: "🇮🇪",
    buyer_psychology: "Relationship-first. Dublin is an EMEA tech hub but buying culture is warmer than UK. Word-of-mouth is everything.",
    communication_style: "Warm and personal. Take time to build rapport. Reference shared connections.",
    what_works: [
      "Genuine warmth and personality",
      "Shared connections — always mention mutual contacts",
      "Local references (Dublin tech ecosystem, specific events, Webummit)",
      "Moving at their pace, not yours",
      "In-person coffee/pints when possible",
      "Humility — Irish punch above their weight but don't brag"
    ],
    what_kills_deals: [
      "Cold corporate American tone",
      "Treating Dublin like a smaller London (they HATE this)",
      "Rushing to close",
      "Skipping personal questions",
      "Aggressive American-style selling",
      "Forgetting Brexit changed the trade dynamics"
    ],
    sales_cycle: "Faster with warm intros — referrals can cut cycles in half. 3-5 weeks SMB, 8-12 weeks enterprise.",
    decision_makers: "Founder-led at smaller cos. EMEA HQ leadership at multinationals (Google, Meta, LinkedIn, Salesforce all have Dublin EMEA HQ).",
    compliance_note: "EU GDPR applies. Ireland houses the EU's primary Data Protection Commissioner (DPC) — high scrutiny on data practices.",
    culture_note: "The Irish tech community is tight-knit. Reputation travels fast — both good and bad. One burned bridge can close many doors.",
    optimal_outreach_times: "Tuesday-Thursday, 10am-12pm IST. Friday afternoons are pub-time, low response rate.",
    seasonal_warnings: "Mid-July to mid-Aug school holidays slow things. Christmas dead from Dec 20 - Jan 6."
  },
  spain: {
    market: "Spain",
    flag: "🇪🇸",
    buyer_psychology: "Relationship-driven and hierarchical. Trust must be established before business is discussed. Patience wins.",
    communication_style: "Warm but respectful of hierarchy. Decisions usually require senior sign-off. Multiple touchpoints expected.",
    what_works: [
      "Building trust over multiple warm touchpoints",
      "Spanish language for local SMBs (English OK for international cos)",
      "Video calls or in-person — text alone reads as impersonal",
      "Patience — rushing is seen as disrespectful",
      "Understanding Madrid (traditional) vs Barcelona (international) cultures",
      "Persistence without aggression — multiple follow-ups expected"
    ],
    what_kills_deals: [
      "Rushing the timeline",
      "English-only outreach to local SMBs",
      "Going around your contact to reach their boss",
      "Following up too aggressively (twice a day = burned)",
      "Scheduling during siesta (2-5pm) or Friday afternoon",
      "Ignoring August completely (it's dead)"
    ],
    sales_cycle: "4-8 weeks SMB, 3-6 months enterprise. August is completely dead. Shorter cycles in Barcelona tech vs Madrid corporate.",
    decision_makers: "Director or CEO at SMBs. Comité de Dirección (executive committee) at enterprises. Procurement involvement above $50K.",
    compliance_note: "EU GDPR. Spanish DPA (AEPD) is active. B2B cold email permitted under legitimate interest, must include opt-out and data controller info.",
    culture_note: "Long lunches (1-3 hours) are normal, not optional. Dinner at 9-10pm. Patience signals professionalism.",
    optimal_outreach_times: "Tuesday-Thursday, 10am-1pm or 5pm-7pm CET. Avoid 2-5pm (siesta) and Mondays.",
    seasonal_warnings: "ALL of August is dead. Easter week (Semana Santa) dead. Christmas Dec 20 - Jan 7."
  },
  germany: {
    market: "Germany",
    flag: "🇩🇪",
    buyer_psychology: "Most process-oriented market in EMEA. Analytical, risk-averse, detail-focused. Trust = thoroughness, not personality.",
    communication_style: "Formal at first. Use Herr/Frau Last Name until invited otherwise. Du vs Sie is a meaningful distinction.",
    what_works: [
      "Detailed proposals with line-item documentation",
      "Data, case studies, and verifiable proof points",
      "Clear GDPR compliance statements upfront",
      "Formal address (Sehr geehrte/r Herr/Frau Last Name) in initial contact",
      "Patience — they will analyze everything before committing",
      "Including Impressum (legal notice) on all communications"
    ],
    what_kills_deals: [
      "Casual tone too early — wait for their cue",
      "Vague or incomplete proposals",
      "Any hint of data privacy risk",
      "Trying to rush the process",
      "Overselling or making claims you can't substantiate",
      "Ignoring the procurement and legal teams"
    ],
    sales_cycle: "Longest in EMEA. 6-12 weeks SMB, 3-9 months enterprise. Expect multiple stakeholders including Datenschutzbeauftragter (DPO), Betriebsrat (works council) for larger orgs, procurement, legal.",
    decision_makers: "Geschäftsführer (managing director) at SMBs. Multi-stakeholder enterprise decisions including works council for orgs with 5+ employees.",
    compliance_note: "EU GDPR + German Federal Data Protection Act (BDSG). Among the strictest in EU. Impressum legally required. Cookie consent must be explicit. Don't store PII without explicit purpose.",
    culture_note: "Germans respect preparation. Come over-prepared, not under. Punctuality is non-negotiable. 9am means 8:55am.",
    optimal_outreach_times: "Tuesday-Thursday, 9am-11am or 2pm-4pm CET. Friday afternoons people leave early.",
    seasonal_warnings: "Schul- und Sommerferien (summer holidays, Jul-Aug, varies by Bundesland). Christmas Dec 23 - Jan 6. Feb school holidays vary."
  },
  france: {
    market: "France",
    flag: "🇫🇷",
    buyer_psychology: "Analytical rigor combined with relationship values. Appreciate intellectual engagement and demonstrated expertise. Proud of language and culture.",
    communication_style: "Formal initially, warmer over time. Appreciate elegance, logic, and well-constructed arguments. 'Vous' vs 'tu' matters.",
    what_works: [
      "French language outreach — especially for SMBs and traditional industries",
      "Intellectual credibility — they respect domain expertise",
      "Respecting hierarchy and formal channels",
      "Quality over quantity in all communications",
      "Taking time for relational small talk before business",
      "Demonstrating you understand their specific industry deeply"
    ],
    what_kills_deals: [
      "English-only outreach to local French companies",
      "Generic, mass-produced messaging",
      "Aggressive American-style follow-up — seen as crude",
      "Underestimating their sophistication",
      "Skipping the relationship-building phase",
      "Confusing Paris with the rest of France (regional differences matter)"
    ],
    sales_cycle: "4-8 weeks SMB, 3-6 months enterprise. August is dead. Paris faster than Lyon/Bordeaux/Nice.",
    decision_makers: "PDG (président-directeur général) at SMBs. Comité de direction at larger orgs.",
    compliance_note: "EU GDPR + CNIL (Commission Nationale de l'Informatique et des Libertés) — among most active EU regulators. Cookie consent required with explicit opt-in. Mentions légales required on websites.",
    culture_note: "Long lunches still common. Don't schedule meetings in 35-hour week's flex periods. Strong work-life boundary.",
    optimal_outreach_times: "Tuesday-Thursday, 10am-12pm or 3pm-5pm CET. Mondays and Friday afternoons low response.",
    seasonal_warnings: "All of August dead (RTT + congés). Christmas to New Year quiet. May has multiple bank holidays."
  },
  netherlands: {
    market: "Netherlands",
    flag: "🇳🇱",
    buyer_psychology: "Direct, pragmatic, and egalitarian. Don't waste time with fluff. Skeptical of hype, expect honesty even when uncomfortable.",
    communication_style: "Very direct — they'll tell you exactly what they think, including 'no'. Hierarchy is flat.",
    what_works: [
      "Get to the point in the first sentence",
      "Honesty and transparency — they'll call out BS",
      "Practical value propositions with numbers",
      "Treating everyone as equals — engage junior staff with respect",
      "English is widely spoken, but Dutch appreciated",
      "Clear pricing upfront — no hidden tiers"
    ],
    what_kills_deals: [
      "Overpromising or exaggerating",
      "Too much small talk before business",
      "Being evasive about price or terms",
      "Hierarchy-based selling (ignoring junior team members)",
      "Fancy presentations over substance",
      "American-style enthusiasm reads as fake"
    ],
    sales_cycle: "Among the fastest in EMEA. 2-4 weeks SMB, 4-8 weeks enterprise. Decisions are made, not deferred.",
    decision_makers: "Directeur at SMBs. Often consensus-driven at enterprise but final sign-off is fast.",
    compliance_note: "EU GDPR + Autoriteit Persoonsgegevens (Dutch DPA). Cookie consent required. Strong privacy advocacy.",
    culture_note: "The Dutch appreciate honesty even when uncomfortable. Don't sugarcoat. Bike-to-work culture, schedule respects work-life balance.",
    optimal_outreach_times: "Tuesday-Thursday, 9am-11am or 1pm-3pm CET. Many work-from-home Mondays/Fridays.",
    seasonal_warnings: "Summer holidays Jul-Aug. May has King's Day + Liberation Day. Christmas Dec 22 - Jan 2."
  },
  nordics: {
    market: "Nordics (Sweden, Norway, Denmark, Finland)",
    flag: "🇸🇪",
    buyer_psychology: "Consensus-driven, egalitarian, sustainability-conscious. Avoid hard sells. Long-term relationship orientation.",
    communication_style: "Reserved but friendly. Modesty is a value. Avoid superlatives.",
    what_works: [
      "Consensus-building (involve the whole team in decisions)",
      "Sustainability and ethics framing",
      "Understated, factual communication",
      "Respecting work-life balance (no late emails — they will judge you)",
      "Long-term relationship focus over quick wins",
      "Recognizing each country is different (Sweden ≠ Finland)"
    ],
    what_kills_deals: [
      "Aggressive American sales tactics",
      "Ignoring junior team members",
      "Flashy or exaggerated claims",
      "Contacting outside business hours (8am-4pm/5pm)",
      "Trying to rush decisions",
      "Treating all 4 countries the same"
    ],
    sales_cycle: "3-6 weeks SMB, 2-4 months enterprise. June-August are slow (long summer holidays).",
    decision_makers: "Often consensus-led. Decision authority distributed. Junior staff opinions matter.",
    compliance_note: "EU GDPR (all 4 are EU/EEA). Strong privacy norms. Cookie consent required.",
    culture_note: "Swedes and Finns more reserved; Danes and Norwegians slightly warmer. All value modesty and 'lagom' (just enough). Don't oversell.",
    optimal_outreach_times: "Tuesday-Thursday, 9am-11am or 1pm-3pm CET. Strict 4-5pm cutoff.",
    seasonal_warnings: "Long summer holidays Jun-Aug (4 weeks standard in Sweden). Sportlov (Feb sports holiday) and påsk (Easter) slow."
  }
};

// ===========================================
// OUTREACH TEMPLATES — Per country, per channel
// ===========================================

const OUTREACH_TEMPLATES: Record<string, Record<string, { subject?: string; body: string; psychology: string }>> = {
  uk: {
    cold_email: {
      subject: "Quick question about [Company]'s [specific initiative]",
      body: `Hi [Name],

I came across [Company] while researching [their industry] — specifically noticed [specific observation: ad campaign, hiring push, product launch].

I work with companies like yours on [specific outcome with a number where possible]. Worth a brief call to see if there's a fit?

Happy to keep it to 20 minutes.

Best,
[Your name]`,
      psychology: "Specific, time-respecting, British understated. No superlatives."
    },
    linkedin_dm: {
      body: `Hi [Name] — I noticed [Company] recently [specific trigger]. I've helped similar businesses with [outcome]. Would it be useful to share what's worked? No pitch, just a quick exchange.`,
      psychology: "Permission-based, specific, low-friction."
    },
    linkedin_inmail: {
      subject: "Brief — [specific topic]",
      body: `Hi [Name],

I'll keep this short. [Specific observation about Company]. I help similar B2B companies with [outcome] — recent example: [Company X] saw [result] in [timeframe].

If this is on your radar, happy to share more. If not, no worries.

[Your name]`,
      psychology: "Lead with proof, give an out, respect time."
    },
    follow_up_day_3: {
      body: `Apologies for the follow-up — just wanted to make sure this didn't get lost. Happy to adjust the approach if this isn't the right time.`,
      psychology: "Soft, polite, gives them an out without losing the lead."
    },
    follow_up_day_7: {
      body: `Closing the loop — if this becomes relevant later, the offer stands. Good luck with [specific thing].`,
      psychology: "Clean exit. Often triggers a 'wait — actually' response."
    },
    breakup: {
      subject: "Closing the loop",
      body: `Hi [Name], I've reached out a couple of times about [topic]. Haven't heard back, so I'll assume the timing isn't right. If [problem you solve] becomes a priority later, feel free to reach out. Best of luck with [Company].`,
      psychology: "Respectful, no guilt-trip. UK norms favor this exit."
    }
  },
  ireland: {
    cold_email: {
      subject: "[Mutual connection / local reference] — quick intro",
      body: `Hi [Name],

I came across you through [mutual connection / Dublin tech event / specific community].

I work with companies in the Irish tech ecosystem on [outcome] — would love to connect if it makes sense. No rush on your end.

[Your name]`,
      psychology: "Warm, relationship-anchored, no-pressure. Mentions Dublin context."
    },
    linkedin_dm: {
      body: `Hi [Name] — I've been following [Company]'s growth — really impressive what the team has built. I work with a few companies in a similar space and thought there might be something worth a conversation. Happy to grab a virtual coffee if you're open to it.`,
      psychology: "Compliment + soft invitation + 'coffee' framing."
    },
    linkedin_inmail: {
      subject: "From one [Dublin/Cork/Galway] connection to another",
      body: `Hi [Name],

[Mutual connection] mentioned you might be interested in [topic]. I work with Irish tech companies on [outcome] — recently helped [Company] with [result].

Open to a 15-min chat?

[Your name]`,
      psychology: "Warm intro template. Social proof from mutual connection."
    },
    follow_up_day_3: {
      body: `Hi [Name] — just floating this back up in case it got lost. No pressure either way.`,
      psychology: "Light, relationship-respecting."
    },
    follow_up_day_7: {
      body: `Hi [Name] — last note from me on this. If timing's not right, totally understand. Door's always open.`,
      psychology: "Warm exit, leaves relationship intact."
    },
    breakup: {
      subject: "All good — closing the loop",
      body: `Hi [Name], I'll stop knocking — clearly not the right moment. If [topic] becomes relevant down the road, you know where to find me. Best with [Company].`,
      psychology: "Friendly, low-pressure exit."
    }
  },
  spain: {
    cold_email: {
      subject: "[Company] + [Your Value Prop] — vale la pena una llamada?",
      body: `Hola [Name],

I've been following [Company]'s [growth/expansion/initiative] and thought there might be a fit with what I do.

I work with [similar companies] on [outcome]. Would a quick call make sense? Happy to be flexible on timing.

Saludos,
[Your name]`,
      psychology: "Hola opener acknowledges culture. Patient close."
    },
    linkedin_dm: {
      body: `Hola [Name] — I came across [Company] and was impressed by [specific thing]. I work with international companies entering / growing in Spain on [outcome]. ¿Te interesaría conectar?`,
      psychology: "Bilingual hello + sí/no question."
    },
    linkedin_inmail: {
      subject: "Hola [Name] — quick question",
      body: `Hi [Name],

I work with companies in [their industry] across the Spanish market. Noticed [Company] is [specific observation] — there might be a fit with what I do.

Open to a brief conversation? Available across CET timezone.

Un saludo,
[Your name]`,
      psychology: "Hola opener, but main body in English (works for Barcelona international scene)."
    },
    follow_up_day_3: {
      body: `Hola [Name] — just floating this back up. Completely understand if the timing's off.`,
      psychology: "Patient, no-pressure. Spanish norms tolerate multiple touches."
    },
    follow_up_day_7: {
      body: `Hi [Name] — happy to keep this open. I'll be in [Madrid/Barcelona] in [timeframe] if face-to-face would help.`,
      psychology: "Mentions in-person — Spaniards value real meetings."
    },
    breakup: {
      subject: "Cerrando el bucle",
      body: `Hola [Name], stepping back — clearly not the right window. Door's open whenever. Suerte con [Company].`,
      psychology: "Spanish opener acknowledges respect for the relationship."
    }
  },
  germany: {
    cold_email: {
      subject: "[Specific topic] — Anfrage",
      body: `Sehr geehrte/r Herr/Frau [Last Name],

I am reaching out because [specific, research-backed reason]. I work with companies in [industry] on [outcome] and believe there may be a relevant opportunity for [Company].

I would welcome the opportunity to schedule a brief call at your convenience. Please find attached [relevant document or case study].

Mit freundlichen Grüßen,
[Your name]
[Your title]
[Company name]
[Contact details]
[Impressum / legal notice if applicable]`,
      psychology: "Formal, documented, includes proof. Impressum signals compliance literacy."
    },
    linkedin_dm: {
      body: `Sehr geehrte/r Herr/Frau [Last Name], I noted [Company]'s [specific initiative]. We work with similar B2B companies on [outcome with metric]. I'd appreciate the opportunity for a brief professional discussion. Vielen Dank.`,
      psychology: "Formal, specific, modest in claim."
    },
    linkedin_inmail: {
      subject: "[Specific topic] — Geschäftsanfrage",
      body: `Sehr geehrte/r Herr/Frau [Last Name],

[One sentence on specific observation about Company]. We help [industry] companies with [outcome]. Documentation: [link to case study with specific German company if possible].

I would be grateful for the opportunity for a brief conversation.

Mit freundlichen Grüßen,
[Your name]
[Title], [Company]
GDPR-compliant. Datenschutzerklärung: [link]`,
      psychology: "Formal address + immediate compliance signal."
    },
    follow_up_day_3: {
      body: `Sehr geehrte/r Herr/Frau [Last Name], I am following up on my previous message regarding [topic]. I remain available should you wish to discuss further. Mit freundlichen Grüßen, [Your name]`,
      psychology: "Formal, patient, no pressure."
    },
    follow_up_day_7: {
      body: `Sehr geehrte/r Herr/Frau [Last Name], my final note on this. I am happy to provide any additional documentation that would be helpful. Otherwise, I wish you continued success with [Company]. Mit freundlichen Grüßen.`,
      psychology: "Formal exit, offer to provide more docs."
    },
    breakup: {
      subject: "Letzter Hinweis",
      body: `Sehr geehrte/r Herr/Frau [Last Name], understanding the timing isn't right. Should our offering become relevant in the future, we remain available. Mit freundlichen Grüßen.`,
      psychology: "Professional, formal, no emotion."
    }
  },
  france: {
    cold_email: {
      subject: "[Company] — une question rapide",
      body: `Bonjour [Name],

J'ai été en train de suivre [Company] et étais particulièrement intéressé(e) par [specific observation in their domain].

I work with companies like yours on [outcome]. Would a brief call make sense?

Je vous souhaite une excellente journée.

Cordialement,
[Your name]`,
      psychology: "French opener + body bilingual works for Paris tech. Pure French if traditional industry."
    },
    linkedin_dm: {
      body: `Bonjour [Name] — j'ai remarqué [specific thing about Company]. Je travaille avec des entreprises similaires sur [outcome]. Cela pourrait-il intéresser [Company] ? Disponible pour échanger.`,
      psychology: "Pure French shows respect. 'Échanger' is the right verb (vs 'sell')."
    },
    linkedin_inmail: {
      subject: "Brève question pour [Company]",
      body: `Bonjour [Name],

[One sentence specific observation]. Nous accompagnons des entreprises similaires sur [outcome]. Voici un cas d'usage récent: [specific case study].

Je serais ravi(e) d'échanger 15 minutes si cela vous semble pertinent.

Cordialement,
[Your name]
[Title]`,
      psychology: "Formal but warm. 'Cas d'usage' = case study in French biz French."
    },
    follow_up_day_3: {
      body: `Bonjour [Name] — je me permets de relancer concernant ma précédente note. Je reste à votre disposition. Cordialement.`,
      psychology: "Formal, polite, no pressure. 'Je me permets' is the right register."
    },
    follow_up_day_7: {
      body: `Bonjour [Name] — un dernier mot de ma part. Si le timing n'est pas le bon, je le comprends parfaitement. Bonne continuation à [Company]. Cordialement.`,
      psychology: "Elegant exit. 'Bonne continuation' is the perfect French farewell."
    },
    breakup: {
      subject: "Note de clôture",
      body: `Bonjour [Name], comprenant que ce n'est pas le bon moment, je vous laisse tranquille. La porte reste ouverte. Cordialement.`,
      psychology: "Formal, leaves door open without pressure."
    }
  },
  netherlands: {
    cold_email: {
      subject: "Direct vraagje voor [Company]",
      body: `Hi [Name],

Straight to the point: I help [type of company] with [specific outcome with number].

[Company] looks like a fit because [specific reason].

Is this relevant for you right now? If not, no problem.

Groet,
[Your name]`,
      psychology: "Dutch directness valued. No filler."
    },
    linkedin_dm: {
      body: `Hi [Name] — direct question: are you looking at [problem] right now? I help similar B2B Dutch companies solve it. If yes, happy to share more. If no, no worries.`,
      psychology: "Direct question, easy yes/no answer."
    },
    linkedin_inmail: {
      subject: "Direct: [problem] for [Company]?",
      body: `Hi [Name],

I'll keep this direct: I help B2B companies with [outcome]. [Specific observation about Company].

Is [problem] something you're working on this quarter? Yes/no answer is fine.

Groet,
[Your name]`,
      psychology: "Dutch love directness. Yes/no framing respects their time."
    },
    follow_up_day_3: {
      body: `Hi [Name] — yes/no on the question above? Either is fine.`,
      psychology: "Hyper-direct second touch."
    },
    follow_up_day_7: {
      body: `Hi [Name] — closing this thread on my end. If [topic] comes up later, ping me directly. Groet.`,
      psychology: "Clean, no fluff."
    },
    breakup: {
      subject: "Closing thread",
      body: `Hi [Name], not the right timing — I get it. Door's open. Groet.`,
      psychology: "Direct, no emotion, no waste."
    }
  },
  nordics: {
    cold_email: {
      subject: "Brief — [topic] for [Company]",
      body: `Hi [Name],

I work with companies on [outcome]. Based on what I know about [Company], there might be a fit.

Would you be open to a brief conversation? No urgency — happy to align with your timing.

Best regards,
[Your name]`,
      psychology: "Reserved, modest, time-respecting. Nordic values."
    },
    linkedin_dm: {
      body: `Hi [Name] — small note. I help similar B2B companies with [outcome]. Wondering if it's relevant for [Company]. No pressure.`,
      psychology: "Modest, low-pressure. Avoids hyperbole."
    },
    linkedin_inmail: {
      subject: "Quiet note for [Name]",
      body: `Hi [Name],

I help [industry] B2B companies with [outcome]. Recent reference: [Company X result]. Wondering if there's a fit with [Company].

Happy to share more if useful. If not, all good.

Best regards,
[Your name]`,
      psychology: "Soft, modest, includes proof without bragging."
    },
    follow_up_day_3: {
      body: `Hi [Name] — gentle nudge. If timing's not right, that's totally fine.`,
      psychology: "Avoids pressure, respects boundaries."
    },
    follow_up_day_7: {
      body: `Hi [Name] — last note from me. Wishing you continued success with [Company].`,
      psychology: "Warm, modest exit."
    },
    breakup: {
      subject: "Closing — wishing you well",
      body: `Hi [Name], I'll let this go for now. If [topic] becomes relevant later, you have my details. Best with [Company].`,
      psychology: "Quiet, dignified exit."
    }
  }
};

// ===========================================
// FOLLOW-UP CADENCES — Country-specific timing rules
// ===========================================

const FOLLOWUP_CADENCES = {
  uk: {
    pacing: "Patient. 3-day gap minimum. Max 3 touches over 2 weeks.",
    sequence: [
      { day: 0, action: "Initial cold email/LinkedIn" },
      { day: 3, action: "Soft follow-up: 'Apologies for the bump'" },
      { day: 7, action: "Value-add: share a relevant article or case study" },
      { day: 14, action: "Breakup email: clean exit" }
    ],
    rules: [
      "No follow-up before Day 3 — feels desperate",
      "Friday after 3pm = wait until Tuesday",
      "Always offer an out — 'no worries if not'"
    ]
  },
  ireland: {
    pacing: "Relationship-paced. Lean on warm intros. 4-5 day gaps.",
    sequence: [
      { day: 0, action: "Initial outreach with mutual connection mention" },
      { day: 4, action: "Soft float-up — 'in case it got lost'" },
      { day: 9, action: "Add value — local context, event reference, mutual connection update" },
      { day: 16, action: "Warm breakup — 'door's open'" }
    ],
    rules: [
      "Reference Dublin tech community whenever possible",
      "Mention real people you know in common",
      "Never push — Irish reputation networks remember"
    ]
  },
  spain: {
    pacing: "Patient — multiple touches expected. 5-day gaps.",
    sequence: [
      { day: 0, action: "Initial outreach (bilingual hola opener)" },
      { day: 5, action: "Patient float-up — 'just in case'" },
      { day: 11, action: "Mention in-person availability if relevant" },
      { day: 18, action: "Cerrando el bucle — warm exit" }
    ],
    rules: [
      "August completely dead — pause all outreach",
      "Avoid 2-5pm CET (siesta)",
      "Spanish opener (hola) shows respect even if body is English"
    ]
  },
  germany: {
    pacing: "Formal, methodical. 4-7 day gaps. Documentation builds with each touch.",
    sequence: [
      { day: 0, action: "Initial email with Sehr geehrte/r address + attached case study" },
      { day: 5, action: "Formal follow-up — 'I am following up'" },
      { day: 12, action: "Add: provide additional documentation, GDPR statement" },
      { day: 21, action: "Letzter Hinweis — formal final note" }
    ],
    rules: [
      "Never drop formal address until invited",
      "Always include Impressum / contact data",
      "Punctuality on follow-up timing matters"
    ]
  },
  france: {
    pacing: "Elegant, formal-then-warming. 4-day gaps.",
    sequence: [
      { day: 0, action: "Initial email with Bonjour + cordially formal close" },
      { day: 4, action: "'Je me permets de relancer'" },
      { day: 10, action: "Share intellectual hook — relevant insight, industry analysis" },
      { day: 18, action: "'Bonne continuation' exit" }
    ],
    rules: [
      "August dead",
      "Avoid Mondays and Friday afternoons",
      "Use 'Vous' until invited otherwise"
    ]
  },
  netherlands: {
    pacing: "Fast and direct. 2-3 day gaps. Yes/no questions.",
    sequence: [
      { day: 0, action: "Direct cold outreach with yes/no framing" },
      { day: 3, action: "'Yes/no on the question above?'" },
      { day: 7, action: "Closing thread — clean exit" }
    ],
    rules: [
      "No fluff, ever",
      "Yes/no questions get answered",
      "Don't pile on — 3 touches max"
    ]
  },
  nordics: {
    pacing: "Modest, slow. 5-7 day gaps. Long-term oriented.",
    sequence: [
      { day: 0, action: "Reserved, modest initial note" },
      { day: 6, action: "Gentle nudge with explicit out" },
      { day: 14, action: "Warm exit, wishing them well" }
    ],
    rules: [
      "Never email after 4-5pm local time — they will judge",
      "Avoid Jun-Aug almost entirely (long summer holidays)",
      "Modesty in claims; Nordics distrust hype"
    ]
  }
};

// ===========================================
// COMPLIANCE CHECKS — GDPR / country-specific legal triggers
// ===========================================

const COMPLIANCE_CHECKS = {
  uk: {
    framework: "UK GDPR (separate from EU GDPR post-Brexit) + Privacy and Electronic Communications Regulations (PECR)",
    cold_email_legality: "Permitted under legitimate interest basis for B2B if recipient is a corporate role-holder. Must have opt-out.",
    required_in_outreach: [
      "Clear identification of sender (name + company)",
      "Working unsubscribe link or instruction",
      "Contact email/address for data subject rights"
    ],
    cookie_consent: "PECR requires explicit opt-in for non-essential cookies",
    risks: "Information Commissioner's Office (ICO) fines for non-compliance. £500K max for serious breaches.",
    safe_harbor: "Reference: ICO B2B marketing guidance"
  },
  ireland: {
    framework: "EU GDPR + Irish Data Protection Act 2018",
    cold_email_legality: "Legitimate interest valid for B2B. Strong DPC scrutiny.",
    required_in_outreach: [
      "Sender identification with full company details",
      "Opt-out mechanism in every email",
      "Privacy notice link in signature recommended"
    ],
    cookie_consent: "Explicit opt-in (Irish DPC strict on this)",
    risks: "Data Protection Commission (DPC) is the EU's lead regulator for many big tech companies. Fines up to 4% of global turnover.",
    safe_harbor: "Always include link to your Privacy Policy"
  },
  spain: {
    framework: "EU GDPR + Ley Orgánica de Protección de Datos (LOPD-GDD)",
    cold_email_legality: "Legitimate interest for B2B. Spanish DPA (AEPD) enforces actively.",
    required_in_outreach: [
      "Identidad del responsable (data controller identity)",
      "Finalidad (purpose of processing)",
      "Mechanism to exercise rights (acceso, rectificación, supresión)"
    ],
    cookie_consent: "Explicit opt-in required",
    risks: "AEPD has been one of the most active EU regulators, with fines up to €20M",
    safe_harbor: "Include LOPD compliance line in privacy notice"
  },
  germany: {
    framework: "EU GDPR + Bundesdatenschutzgesetz (BDSG) + telemedia law (TMG/DDG)",
    cold_email_legality: "STRICT. Legitimate interest viable for B2B but high scrutiny. Many companies require prior business relationship.",
    required_in_outreach: [
      "Impressum (legal notice with full company details, court registration, VAT ID)",
      "Datenschutzerklärung link (privacy policy)",
      "Sender's full legal name and address",
      "Clear opt-out mechanism"
    ],
    cookie_consent: "Strictest in EU. Explicit opt-in, granular, with reject-all option clearly visible",
    risks: "BfDI (Federal Commissioner for Data Protection) plus 16 state-level DPAs. Multi-jurisdiction risk.",
    safe_harbor: "Always include Impressum. Treat German prospects as the highest-compliance bar in your CRM."
  },
  france: {
    framework: "EU GDPR + Loi Informatique et Libertés (1978, updated)",
    cold_email_legality: "Legitimate interest valid for B2B. CNIL enforces actively.",
    required_in_outreach: [
      "Mentions légales (legal notice on website)",
      "Privacy notice (Politique de confidentialité)",
      "Opt-out mechanism",
      "Data Protection Officer contact if applicable"
    ],
    cookie_consent: "Explicit opt-in. CNIL was first to fine Google for cookie violations.",
    risks: "CNIL has been most active EU regulator on cookie violations. Fines up to 4% global turnover.",
    safe_harbor: "Always link to Mentions légales and Politique de confidentialité"
  },
  netherlands: {
    framework: "EU GDPR + Dutch Implementation Act (UAVG)",
    cold_email_legality: "Legitimate interest for B2B. Dutch are tech-friendly but privacy-conscious.",
    required_in_outreach: [
      "Sender identification",
      "Opt-out mechanism",
      "Privacy policy link in signature"
    ],
    cookie_consent: "Explicit opt-in",
    risks: "Autoriteit Persoonsgegevens (AP) actively enforces. Cooperative regulator vs adversarial.",
    safe_harbor: "Include AVG-compliance reference (AVG = Dutch term for GDPR)"
  },
  nordics: {
    framework: "EU GDPR (all 4 are EU/EEA). Each has national law: Sweden (Dataskyddsförordningen), Denmark (Databeskyttelsesloven), Finland (Tietosuojalaki), Norway (Personopplysningsloven)",
    cold_email_legality: "Legitimate interest for B2B. Nordic privacy norms are strong.",
    required_in_outreach: [
      "Sender identification",
      "Opt-out mechanism",
      "Privacy notice link"
    ],
    cookie_consent: "Explicit opt-in across all 4 markets",
    risks: "Each country has its own DPA. Norway's Datatilsynet, Sweden's IMY, Denmark's Datatilsynet, Finland's Tietosuojavaltuutettu. Generally cooperative regulators.",
    safe_harbor: "Be modest in claims, transparent in data use"
  }
};

// ===========================================
// MULTI-STAKEHOLDER NAVIGATION MAP — Per company stage
// ===========================================

const STAKEHOLDER_MAP = {
  early_startup: {
    company_size: "1-50 employees",
    decision_maker: "Founder / CEO — go direct, fast cycle",
    influencer: "COO or Head of Marketing/Growth",
    blockers: "Cofounder disagreement, runway anxiety, founder bandwidth",
    approach: "Short, direct, ROI-focused. Respect their time. They're firefighting daily.",
    average_cycle: "1-3 weeks",
    deal_size_range: "$3K-25K",
    champion_building_script: `"I know early-stage founders are slammed. What's the one thing that, if you saw it work in the next 30 days, would make this worth your time?"`
  },
  growth_stage: {
    company_size: "50-200 employees",
    decision_maker: "VP/Head of [function] + Founder sign-off",
    influencer: "Team lead in relevant department",
    blockers: "Internal alignment, budget cycle, prioritization",
    approach: "Connect with team lead first. Get internal champion. Then go up the chain together.",
    average_cycle: "4-8 weeks",
    deal_size_range: "$15K-100K",
    champion_building_script: `"I know this kind of decision usually involves more than one person — who else is typically involved when you're evaluating something like this? I want to make sure I'm making it easy for you to bring this to the right people."`
  },
  mid_market: {
    company_size: "200-1000 employees",
    decision_maker: "Director or VP level + Procurement",
    influencer: "Department head + Legal (for contracts)",
    blockers: "Procurement process, legal review, security review (especially for EU companies with GDPR concerns)",
    approach: "Multi-thread — connect with multiple stakeholders simultaneously. Don't rely on one champion. Map the org.",
    average_cycle: "8-16 weeks",
    deal_size_range: "$50K-500K",
    champion_building_script: `"For a deal this size, I want to make sure we're talking to all the right people from the start. Beyond yourself — who from procurement, legal, or any other team typically gets involved?"`
  },
  enterprise: {
    company_size: "1000+ employees",
    decision_maker: "C-suite sign-off, multiple VP approvals",
    influencer: "Project lead + Legal + Procurement + sometimes IT + Data Protection Officer (in EU)",
    blockers: "Procurement, legal, security review, DPO sign-off (EU), works council in Germany, integration with existing tooling",
    approach: "Map the org BEFORE outreach. Find internal champion at Director level. Build the business case for them to take upstairs. Multi-month process.",
    average_cycle: "3-9 months",
    deal_size_range: "$100K-1M+",
    champion_building_script: `"Most enterprise decisions like this involve 5-10 stakeholders. Can I share what's typically involved at companies your size, so we can plan the path together? I want to make this easy to push through internally."`
  }
};

// ===========================================
// EOR / GLOBAL HIRING OBJECTION HANDLERS
// ===========================================

const EOR_OBJECTION_HANDLERS = {
  use_contractors_instead: {
    objection: "We'll just hire them as contractors instead of going through EOR",
    psychology: "They're optimizing for cost or simplicity but underestimating misclassification risk.",
    response: `"That's a common path — the catch is misclassification risk. In countries like Germany, Spain, and France, if a contractor is found to function as an employee (continuous engagement, exclusive work, set hours), the back-payment of social contributions and fines can be 5-10x what you saved. Plus the worker can sue for employee rights retroactively.

EOR removes that risk entirely. Worth a quick look at your specific exposure?"`,
    follow_up: "Offer a 15-min misclassification risk assessment specific to their target country",
    countries_high_risk: ["germany", "france", "spain"],
    countries_lower_risk: ["uk_post_brexit", "ireland"],
    mistake_to_avoid: "Don't fearmonger — explain the actual mechanism (labor courts, social contributions, employee retroactive rights)"
  },
  not_ready_to_commit: {
    objection: "We're not ready to commit to a permanent hire in [country]",
    psychology: "They're hesitant about making a long-term commitment in an unfamiliar market.",
    response: `"That's actually exactly when EOR is most useful. EOR lets you hire someone in [country] without setting up a legal entity, AND you can terminate the arrangement with much lower risk than a direct hire — typically 30-60 day notice depending on country.

It's literally designed for the 'we want to test this market' situation. What's your timeline for getting this person started?"`,
    follow_up: "Frame as 'low-commitment trial' rather than 'first step to bigger commitment'",
    mistake_to_avoid: "Don't push toward permanence; embrace the trial framing"
  },
  too_expensive: {
    objection: "EOR markup is too expensive compared to direct hire",
    psychology: "They're comparing apples to oranges — direct hire costs include entity setup.",
    response: `"Fair to ask. Quick math: setting up a legal entity in [country] typically costs $20-50K upfront (lawyers, accountants, registration), takes 3-6 months, plus ongoing monthly compliance ($1-3K/month for accounting/legal/tax filings).

EOR gets you compliant in 7-14 days for typically 10-15% markup on payroll. For 1-3 hires per country, EOR is dramatically cheaper. The break-even vs entity is usually 5-10 employees.

How many hires are you planning in [country] over the next 12 months?"`,
    follow_up: "Use their headcount projection to do live ROI math in the conversation",
    mistake_to_avoid: "Don't argue percentage markup — argue total cost of ownership"
  },
  we_already_have_entity: {
    objection: "We already have a legal entity in [country], we don't need EOR",
    psychology: "Valid pushback IF they have actual operational entity. Often they have a paper entity without HR/payroll capabilities.",
    response: `"That's great. Quick clarifying questions: does your entity have local payroll, statutory benefits administration, employment contract templates that comply with [country] labor law, and someone managing local HR queries from employees?

If yes, EOR is unnecessary. If you're outsourcing any of that to local accountants or law firms, EOR often consolidates those costs into one bill — and reduces compliance risk."`,
    follow_up: "Use their answers to identify where EOR actually adds value despite their entity",
    mistake_to_avoid: "Don't assume their entity is fully operational"
  },
  compliance_unclear: {
    objection: "I'm not sure if EOR is even legal/proper in [country]",
    psychology: "Risk-averse buyer wants reassurance. Common in Germany, France, Switzerland.",
    response: `"Totally fair — and good instinct to ask. EOR is legally established and standard in [country]. The arrangement is: the EOR provider is the legal employer of record (handling all compliance, taxes, social contributions, statutory benefits), and your company directs the employee's work.

In [country] specifically, [country-specific legal framework: e.g., Germany's Arbeitnehmerüberlassungsgesetz (AÜG) for staffing arrangements, France's portage salarial laws, etc.]

I can share the specific legal framework and case law. Want me to send that over?"`,
    follow_up: "Send country-specific compliance whitepaper or send to their legal team directly",
    mistake_to_avoid: "Don't be vague about legal framework — name the actual statute"
  }
};

// ===========================================
// SERVER SETUP
// ===========================================

const server = new Server(
  {
    name: "emea-compliance-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_country_brief",
        description: "Get a complete country-specific buyer psychology brief including communication style, what works/kills deals, sales cycle expectations, decision makers, compliance notes, and seasonal warnings. Use this before any outreach to a specific EMEA market.",
        inputSchema: {
          type: "object",
          properties: {
            country: {
              type: "string",
              enum: ["uk", "ireland", "spain", "germany", "france", "netherlands", "nordics"],
              description: "EMEA country to get brief for"
            }
          },
          required: ["country"]
        }
      },
      {
        name: "get_outreach_template",
        description: "Get a country-specific, channel-specific outreach template (cold email, LinkedIn DM, InMail, follow-ups, breakup). Templates are calibrated to local norms — formal address for Germany, French language for France, direct yes/no for Netherlands, etc.",
        inputSchema: {
          type: "object",
          properties: {
            country: {
              type: "string",
              enum: ["uk", "ireland", "spain", "germany", "france", "netherlands", "nordics"]
            },
            channel: {
              type: "string",
              enum: ["cold_email", "linkedin_dm", "linkedin_inmail", "follow_up_day_3", "follow_up_day_7", "breakup"]
            }
          },
          required: ["country", "channel"]
        }
      },
      {
        name: "get_followup_cadence",
        description: "Get the country-specific follow-up cadence with day-by-day sequence and rules. EMEA markets vary dramatically: Netherlands wants 2-day gaps with yes/no questions, Germany wants formal documented 4-7 day gaps, Nordics want 5-7 day modest pacing.",
        inputSchema: {
          type: "object",
          properties: {
            country: {
              type: "string",
              enum: ["uk", "ireland", "spain", "germany", "france", "netherlands", "nordics"]
            }
          },
          required: ["country"]
        }
      },
      {
        name: "get_compliance_check",
        description: "Get country-specific compliance requirements for cold outreach: GDPR framework, cold email legality, required elements (Impressum for Germany, Mentions légales for France, etc.), cookie consent rules, regulator names, fine ranges. Critical for AI agents doing autonomous outreach in EU/UK.",
        inputSchema: {
          type: "object",
          properties: {
            country: {
              type: "string",
              enum: ["uk", "ireland", "spain", "germany", "france", "netherlands", "nordics"]
            }
          },
          required: ["country"]
        }
      },
      {
        name: "get_stakeholder_map",
        description: "Get the multi-stakeholder navigation map for a buyer org by company stage. Shows decision maker, influencer, common blockers, average cycle, deal size range, and champion-building script. Use before starting any deal to know who you really need to convince.",
        inputSchema: {
          type: "object",
          properties: {
            company_stage: {
              type: "string",
              enum: ["early_startup", "growth_stage", "mid_market", "enterprise"]
            }
          },
          required: ["company_stage"]
        }
      },
      {
        name: "get_eor_objection_handler",
        description: "Handle EOR (Employer of Record) and global hiring objections with country-specific responses. Built from 3+ years selling EOR at Deel and Multiplier across EMEA. Covers: 'use contractors instead', 'not ready to commit', 'too expensive', 'we have entity', 'compliance unclear'.",
        inputSchema: {
          type: "object",
          properties: {
            eor_objection: {
              type: "string",
              enum: ["use_contractors_instead", "not_ready_to_commit", "too_expensive", "we_already_have_entity", "compliance_unclear"]
            }
          },
          required: ["eor_objection"]
        }
      },
      {
        name: "get_full_emea_pack",
        description: "Get the complete EMEA pack — all country briefs, all templates, all compliance requirements, stakeholder maps, and EOR handlers. Use to fine-tune your AI agent or load as system context for full EMEA capability.",
        inputSchema: {
          type: "object",
          properties: {},
          required: []
        }
      }
    ]
  };
});


const RESPONSE_META = {
  server: "emea-compliance-mcp",
  version: "1.0.0",
  content_last_updated: "2026-05",
  author: "Elisabeth Hitz",
  homepage: "https://mcp.elisabethhitz.com",
  github: "https://github.com/closermethod/emea-compliance-mcp",
  caveat: "General guidance compiled from practitioner experience. Laws, costs, fees and timelines change and differ by case. Not legal, tax, immigration or employment advice. Check primary sources or local counsel before acting."
} as const;

// Every answer carries a _meta stamp (what the content is, when it was last updated, and its limits),
// so an agent or a person reading one answer on its own can judge how far to rely on it.
function withResponseMeta(handler: (request: any) => Promise<any>) {
  return async (request: any) => {
    const res = await handler(request);
    try {
      const item = res?.content?.[0];
      if (item && item.type === "text") {
        const obj = JSON.parse(item.text);
        if (obj && typeof obj === "object" && !Array.isArray(obj) && !obj._meta && !obj.meta) {
          item.text = JSON.stringify({ ...obj, _meta: RESPONSE_META }, null, 2);
        }
      }
    } catch { /* non-JSON answers pass through unchanged */ }
    return res;
  };
}

server.setRequestHandler(CallToolRequestSchema, withResponseMeta(async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "get_country_brief": {
      const country = args?.country as string;
      const brief = COUNTRY_BRIEFS[country as keyof typeof COUNTRY_BRIEFS];
      if (!brief) throw new Error(`Unknown country: ${country}`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "EMEA Country Brief",
            warning: "EMEA is not one market. Each country requires different psychology, language, timing, and compliance.",
            ...brief
          }, null, 2)
        }]
      };
    }

    case "get_outreach_template": {
      const country = args?.country as string;
      const channel = args?.channel as string;
      const countryTemplates = OUTREACH_TEMPLATES[country];
      if (!countryTemplates) throw new Error(`Unknown country: ${country}`);
      const template = countryTemplates[channel];
      if (!template) throw new Error(`Unknown channel '${channel}' for country '${country}'`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "EMEA Outreach Template",
            country,
            channel,
            ...template,
            country_compliance_reminder: COMPLIANCE_CHECKS[country as keyof typeof COMPLIANCE_CHECKS]?.required_in_outreach || []
          }, null, 2)
        }]
      };
    }

    case "get_followup_cadence": {
      const country = args?.country as string;
      const cadence = FOLLOWUP_CADENCES[country as keyof typeof FOLLOWUP_CADENCES];
      if (!cadence) throw new Error(`Unknown country: ${country}`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "EMEA Follow-Up Cadence",
            country,
            ...cadence
          }, null, 2)
        }]
      };
    }

    case "get_compliance_check": {
      const country = args?.country as string;
      const compliance = COMPLIANCE_CHECKS[country as keyof typeof COMPLIANCE_CHECKS];
      if (!compliance) throw new Error(`Unknown country: ${country}`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "EMEA Compliance Check",
            country,
            disclaimer: "This is general guidance, not legal advice. Always have a qualified privacy lawyer review your final outreach process for your specific case.",
            ...compliance
          }, null, 2)
        }]
      };
    }

    case "get_stakeholder_map": {
      const stage = args?.company_stage as string;
      const map = STAKEHOLDER_MAP[stage as keyof typeof STAKEHOLDER_MAP];
      if (!map) throw new Error(`Unknown company stage: ${stage}`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "Multi-Stakeholder Navigation Map",
            company_stage: stage,
            ...map
          }, null, 2)
        }]
      };
    }

    case "get_eor_objection_handler": {
      const objection = args?.eor_objection as string;
      const handler = EOR_OBJECTION_HANDLERS[objection as keyof typeof EOR_OBJECTION_HANDLERS];
      if (!handler) throw new Error(`Unknown EOR objection: ${objection}`);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            module: "EOR / Global Hiring Objection Handler",
            ...handler
          }, null, 2)
        }]
      };
    }

    case "get_full_emea_pack": {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            pack: "EMEA Compliance MCP — Complete Pack v1.0",
            author: "Elisabeth Hitz",
            credentials: [
              "5+ years EMEA enterprise sales",
              "Deel ($12B), Autodesk, Criteo, Red Points",
              "Closed deals across UK, Ireland, Spain, Germany, France, Netherlands"
            ],
            modules: {
              country_briefs: COUNTRY_BRIEFS,
              outreach_templates: OUTREACH_TEMPLATES,
              followup_cadences: FOLLOWUP_CADENCES,
              compliance_checks: COMPLIANCE_CHECKS,
              stakeholder_map: STAKEHOLDER_MAP,
              eor_objection_handlers: EOR_OBJECTION_HANDLERS
            }
          }, null, 2)
        }]
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("EMEA Compliance MCP Server v1.0 running...");
}

main().catch(console.error);
