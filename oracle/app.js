/**
 * OracleDesk — Standalone English AI I Ching & 3-Card Tarot Web MVP ($3.99 Hard Paywall)
 * Zero external dependencies. Deploy directly to Cloudflare Pages or any static host.
 */
(function (root) {
  "use strict";

  const APP_CONFIG = {
    priceUsd: 3.99,
    // Live Creem checkout link for OracleDesk Deep Reading ($3.99 one-time)
    creemCheckoutUrl: "https://www.creem.io/product/prod_5QFZrUIoJZnBzATmsf1bNr",
    storageKey: "oracledesk_unlocked_license_v1",
    // Verified receiving fallback (verbatim from receiving.json)
    fallbackPayment: {
      okxUid: "865446268301345409",
      usdtTrc20: "TCXZWYc2ErA1bGT1xHQMGEfQ1mV3yRgE4g",
      usdtBep20: "0xbda25b6712f5137fb552474a9a9be2f32fdcd0c3"
    }
  };

  const TRIGRAM_BITS = {
    "111": "Heaven",
    "000": "Earth",
    "100": "Thunder",
    "010": "Water",
    "001": "Mountain",
    "011": "Wind",
    "101": "Fire",
    "110": "Lake"
  };

  /**
   * Compact authentic King Wen 64 Hexagrams dataset.
   * Tuple format: [id, binary(bottom->top), pinyin, englishName, valence, coreVerdict, deepFocus, timing, careerTip, loveTip]
   */
  const HEXAGRAM_TUPLES = [
    [1, "111111", "Qian", "The Creative", "positive", "Momentum strongly favors decisive initiative and principled leadership.", "Creative power is at full strength; align ambition with discipline so force does not turn into arrogance.", "Act within the next 7–14 days while energy is peaking.", "Pitch the bold proposal, claim ownership, and set clear milestones.", "Take the first honest step rather than waiting for perfection."],
    [2, "000000", "Kun", "The Receptive", "positive", "Yielding strength and steady support achieve more now than pushing hard.", "Lasting gains come from listening, structuring resources, and partnering with capable allies.", "Allow 2–4 weeks for conditions to ripen naturally.", "Focus on execution reliability, operations, and backing a proven sponsor.", "Lead with warmth, patience, and consistent presence over dramatic gestures."],
    [3, "100010", "Zhun", "Difficulty at the Beginning", "cautious", "Early friction is normal—organize first and seek trusted help before scaling.", "New ventures face inevitable birth pains; chaos subsides once you assign clear roles and priorities.", "Expect 3–6 weeks of initial turbulence before traction stabilizes.", "Ship a small MVP and recruit one experienced advisor before expanding.", "Slow the pace so early misunderstandings do not harden into distance."],
    [4, "010001", "Meng", "Youthful Folly", "cautious", "Approach this with beginner's humility and verify missing facts before committing.", "Inexperience is not a flaw unless paired with stubbornness; ask direct questions and respect boundaries.", "Pause 1–2 weeks to gather real data before deciding.", "Audit assumptions, request mentorship, and avoid guessing on specs or pricing.", "Clarify expectations early instead of projecting untested hopes."],
    [5, "111010", "Xu", "Waiting", "neutral", "The outcome is viable, but timing is not ripe yet—prepare calmly while waiting.", "Forcing an immature situation creates avoidable resistance; use the pause to sharpen readiness.", "A clearer opening arrives after a 2–4 week holding window.", "Polish deliverables and cash reserves so you can move the moment approval lands.", "Give the other person breathing room without withdrawing affection."],
    [6, "010111", "Song", "Conflict", "challenging", "Avoid an all-out battle—de-escalate, document facts, and seek neutral mediation.", "Winning an argument right now risks losing the broader relationship or wasting vital energy.", "Do not escalate in the next 10 days; settle mid-way.", "Move negotiations into written terms and invite an objective third party.", "Address the root insecurity calmly instead of keeping score."],
    [7, "010000", "Shi", "The Army", "neutral", "Discipline, clear leadership, and a legitimate goal turn complexity into victory.", "Scattered effort will fail; unify your strategy under one clear metric and chain of command.", "Commit to a structured 30-day sprint with weekly checkpoints.", "Define one measurable KPI and cut side quests immediately.", "Agree on shared ground rules before tackling sensitive topics."],
    [8, "000010", "Bi", "Holding Together", "positive", "Genuine alliance and timely commitment bring strong mutual benefit.", "Check whether core values truly align; once confirmed, commit wholeheartedly without hesitation.", "Reach out and solidify partnerships within 7–10 days.", "Form a clear alliance with a complementary teammate or distribution partner.", "Show up reliably—shared rituals strengthen trust faster than grand promises."],
    [9, "111011", "Xiao Chu", "Small Taming", "cautious", "Dense clouds without rain yet—refine small details rather than forcing a breakthrough.", "Large shifts are temporarily capped, but incremental improvements compound quietly in your favor.", "Expect modest, steady progress over the next 2–3 weeks.", "Optimize conversion leaks, copy, and daily habits instead of a full relaunch.", "Nurture connection through small thoughtful acts rather than heavy talks."],
    [10, "110111", "Lu", "Treading", "cautious", "You are walking near a tiger's tail—courtesy, poise, and precision keep you safe.", "High-stakes stakeholders reward calm professionalism and clear awareness of unspoken rules.", "Navigate carefully over the next 1–2 weeks; verify every commitment.", "Stay tactful with senior decision-makers and back every claim with evidence.", "Respect emotional boundaries while remaining transparent about your needs."],
    [11, "111000", "Tai", "Peace", "positive", "Conditions are unusually harmonious—capitalize on open doors while alignment holds.", "Heaven and Earth communicate freely here; collaborative energy flows with minimal friction.", "A prime 2–4 week expansion window is open right now.", "Launch joint initiatives, close warm deals, and invest in long-term goodwill.", "Enjoy mutual ease and use this calm season to deepen shared plans."],
    [12, "000111", "Pi", "Standstill", "challenging", "Communication is blocked—conserve resources and stay principled until stagnation clears.", "Pushing against closed doors drains morale; retreat inward to strengthen your own position.", "Hold major launches for 3–6 weeks while external friction passes.", "Trim burn rate, protect margins, and focus on self-contained skill upgrades.", "Step back from circular arguments; give space for perspectives to reset."],
    [13, "101111", "Tong Ren", "Fellowship", "positive", "Open collaboration beyond narrow cliques unlocks real momentum.", "Shared purpose beats isolated genius; invite transparency and treat allies as equals.", "Best window for community outreach is within the next 2 weeks.", "Build in public, partner across teams, and share credit generously.", "Bond over shared values and open social circles rather than secrecy."],
    [14, "111101", "Da You", "Great Possession", "positive", "Abundance is within reach—steward success with modesty and clarity.", "High visibility and strong assets amplify both virtues and flaws; stay grounded as rewards arrive.", "Strong harvest window across the next 30 days.", "Monetize proven demand cleanly and reinvest profits into durable moats.", "Be generous with appreciation and keep ego out of shared decisions."],
    [15, "001000", "Qian", "Modesty", "positive", "Quiet competence and understated grace will carry you smoothly through.", "Modesty reduces envy and invites support; let tangible results speak louder than self-promotion.", "Steady, reliable advancement over the next 2–4 weeks.", "Under-promise slightly, over-deliver consistently, and credit contributors.", "Listen more than you defend; humility dissolves lingering tension."],
    [16, "000100", "Yu", "Enthusiasm", "positive", "Shared excitement creates lift—channel inspiration into concrete preparation.", "Momentum builds fast when people feel energized, provided you pair enthusiasm with realism.", "Strike while enthusiasm is high within the next 7–14 days.", "Rally stakeholders around a vivid demo and lock down next steps immediately.", "Plan a joyful shared experience to reignite warmth and optimism."],
    [17, "100110", "Sui", "Following", "neutral", "Adapt fluidly to changing conditions rather than clinging to a rigid script.", "Influence comes from reading the current and aligning with what genuinely works now.", "Stay flexible over the next 2 weeks; let feedback guide pivots.", "Follow actual user pull and market signals instead of sunk-cost plans.", "Meet your partner where they are today rather than an idealized version."],
    [18, "011001", "Gu", "Work on What Has Been Spoiled", "transformative", "Old neglect must be repaired at the root—fixing it now restores full vitality.", "Inherited debt, technical or emotional, will not vanish on its own; deliberate cleanup creates renewal.", "Dedicate 3 days before and 3 days after change to audit and reinforce.", "Refactor brittle workflows, clear lingering bugs, or renegotiate stale contracts.", "Name old resentments honestly and agree on concrete new patterns."],
    [19, "110000", "Lin", "Approach", "positive", "Rising momentum brings opportunity—lead generously while remembering cycles turn.", "Conditions are expanding rapidly; teach, support, and build reserves for quieter months ahead.", "Favorable 1–2 month growth cycle beginning now.", "Scale winning campaigns while documenting processes for future resilience.", "Lean into growing closeness with openness and emotional maturity."],
    [20, "000011", "Guan", "Contemplation", "neutral", "Step back to observe the bigger pattern before making your next move.", "Clarity arrives through detached observation rather than frantic activity; inspect your own example too.", "Take 5–10 days for strategic review before committing.", "Analyze funnel data and user behavior deeply before changing direction.", "Observe actions over words and reflect honestly on your own patterns."],
    [21, "100101", "Shi He", "Biting Through", "transformative", "A clear obstacle blocks progress—confront it decisively with fairness and facts.", "Half-measures prolong friction; cut cleanly through ambiguity while avoiding harshness.", "Resolve the bottleneck decisively within the next 7–14 days.", "Enforce boundaries, fix broken accountability, or end an unproductive deal.", "Have the candid conversation you have been postponing—clear air heals."],
    [22, "101001", "Bi", "Grace", "neutral", "Polish and presentation open doors, but substance must still anchor major choices.", "Refining design and storytelling enhances small wins; do not mistake aesthetics for core foundation.", "Good 1–2 week window for launches, portfolios, and creative polish.", "Upgrade landing pages, pitch visuals, and onboarding clarity without overpromising.", "Bring romance and thoughtfulness to small moments while staying authentic."],
    [23, "000001", "Bo", "Splitting Apart", "challenging", "An outdated structure is eroding—do not force growth; protect your core and wait.", "Trying to prop up a decaying arrangement wastes energy; preserve essentials until the cycle bottoms.", "Defensive posture advised for the next 3–4 weeks.", "Cut unprofitable channels, secure cash runway, and avoid speculative bets.", "Accept what is naturally ending rather than clinging out of fear."],
    [24, "100000", "Fu", "Return", "positive", "A turning point has arrived—fresh energy is returning gently from within.", "After decline or fatigue, life begins to rebuild; protect the tender new cycle with healthy habits.", "Early recovery begins within 7 days; nurture it steadily.", "Revisit a core strength with fresh eyes and restart small daily shipping.", "A sincere fresh start or emotional thaw is possible—keep it gentle."],
    [25, "100111", "Wu Wang", "Innocence", "neutral", "Act with clean intent and zero manipulation; unexpected snags pass if you stay straight.", "Ulterior motives backfire here; simplicity, honesty, and natural alignment protect your path.", "Keep decisions transparent over the next 2 weeks.", "Price fairly, ship honest value, and avoid gimmicks or inflated claims.", "Be direct and sincere without testing games or hidden agendas."],
    [26, "111001", "Da Chu", "Great Taming", "positive", "Accumulated skill and restraint prepare you for a substantial breakthrough.", "Hold back impulsive spending of energy; study proven precedents and let capacity compound.", "Consolidate for 2–3 weeks, then step onto a larger stage.", "Build reusable assets, case studies, and domain depth before pitching enterprise.", "Steady emotional self-control builds deep long-term security."],
    [27, "100001", "Yi", "Nourishment", "neutral", "Watch carefully what you consume and what you speak—quality inputs shape outcomes.", "Physical energy, attention, and words either nourish growth or quietly drain it.", "Audit habits and commitments over the next 10–14 days.", "Focus on high-margin work and sustainable pacing over burnout hustle.", "Speak kindly and nourish mutual trust instead of feeding anxious thoughts."],
    [28, "011110", "Da Guo", "Preponderance of the Great", "challenging", "The ridgepole is under heavy strain—act boldly and shed excess weight now.", "Ordinary incrementalism is too slow for this pressure; make an unconventional but decisive adjustment.", "Act promptly within 7–10 days before stress compounds.", "Cut bloated scope, restructure heavy obligations, or pivot decisively.", "Address heavy unspoken pressure honestly before burnout fractures trust."],
    [29, "010010", "Kan", "The Abysmal (Water)", "challenging", "Repeated challenges test your composure—flow steadily like water without losing heart.", "Fear magnifies danger; steady competence, honesty, and staying true to your principles carry you through.", "Expect a 2–4 week endurance stretch; focus on one step at a time.", "Double down on core craft, risk controls, and cash discipline.", "Stay emotionally steady and truthful even when feelings run deep."],
    [30, "101101", "Li", "The Clinging (Fire)", "positive", "Clarity and visibility shine brightly when anchored to something nourishing and true.", "Fire needs fuel to endure; pair charisma and insight with grounded relationships and ethics.", "High-visibility window over the next 2–3 weeks.", "Publish clear thought leadership, demos, and transparent metrics.", "Cultivate warmth and mutual clarity—let both partners shine."],
    [31, "001110", "Xian", "Influence", "positive", "Mutual attraction and subtle resonance open doors effortlessly—stay receptive.", "True influence never coerces; calm openness draws the right allies and ideas toward you.", "Strong rapport window within the next 7–14 days.", "Lead discovery calls with empathy; resonant positioning closes naturally.", "Deep emotional receptivity—let connection unfold authentically."],
    [32, "011100", "Heng", "Duration", "positive", "Consistency and enduring character create compounding success over time.", "Avoid chasing novelty; renew your commitment daily while adapting tactics to real life.", "Think in 90-day quarters rather than overnight spikes.", "Stick with your winning distribution channel and compound weekly output.", "Reliability and shared daily care outlast fleeting intensity."],
    [33, "001111", "Dun", "Retreat", "cautious", "Strategic withdrawal is strength, not defeat—step back cleanly before friction peaks.", "Leaving an unfavorable arena preserves energy and dignity for a far better battlefield.", "Disengage tactfully within the next 1–2 weeks.", "Walk away from low-margin clients or toxic politics without burning bridges.", "Take calm space to cool heated dynamics rather than forcing resolution."],
    [34, "111100", "Da Zhuang", "Great Power", "positive", "You hold real leverage—use power only where it is fair, measured, and sustainable.", "Strength without restraint rams into walls; direct your energy with precision and integrity.", "Strong action window over the next 2 weeks—stay measured.", "Negotiate from strength with clear walk-away lines and zero bluster.", "Protect rather than dominate; firmness paired with gentleness wins hearts."],
    [35, "000101", "Jin", "Progress", "positive", "Recognition and upward advancement are rising steadily like the morning sun.", "Share credit with capable sponsors and keep your motives transparent as visibility increases.", "Clear upward momentum across the next 2–6 weeks.", "Present results to leadership, expand reach, or raise rates with proof.", "Warmth and optimism brighten the relationship—express appreciation openly."],
    [36, "101000", "Ming Yi", "Darkening of the Light", "challenging", "Keep your inner clarity protected and maintain a low profile in an unfavorable climate.", "Do not broadcast plans to unsympathetic audiences; stay resilient quietly until conditions shift.", "Guard energy and stay discreet for 3–6 weeks.", "Avoid public workplace battles; document quietly and prepare exit options.", "Protect your emotional peace and confide only in truly safe people."],
    [37, "101011", "Jia Ren", "The Family", "positive", "Order begins at home—clear roles, warmth, and integrity anchor outer success.", "When inner culture and personal integrity are solid, external performance follows naturally.", "Strengthen core foundations over the next 2–3 weeks.", "Tighten internal team rituals, documentation, and clear ownership.", "Prioritize home harmony, honest care, and reliable follow-through."],
    [38, "110101", "Kui", "Opposition", "cautious", "Differences are sharp right now—focus on small areas of agreement instead of grand unity.", "Polarization softens when you honor distinct viewpoints rather than demanding total sameness.", "Keep commitments modular over the next 2–3 weeks.", "Deliver small mutually beneficial wins instead of pitching a giant overhaul.", "Acknowledge differing styles with curiosity rather than suspicion."],
    [39, "001010", "Jian", "Obstruction", "challenging", "Direct forward push is blocked—pause, look inward, and enlist experienced allies.", "Obstacles serve as a mirror; refining your own approach opens a safer side route.", "Hold aggressive moves for 2–4 weeks; regroup and seek counsel.", "Identify the real skill or positioning gap and consult a veteran operator.", "Pause pressure and reflect honestly on what you each need to feel safe."],
    [40, "010100", "Xie", "Deliverance", "positive", "Tension is breaking like a spring storm—forgive what passed and act cleanly.", "Once relief arrives, either return swiftly to normal rhythm or finish remaining cleanup without delay.", "Breakthrough relief arrives within 1–2 weeks.", "Ship the overdue fix, clear bottlenecks, and simplify bloated processes.", "Release old grievances promptly so fresh goodwill can take root."],
    [41, "110001", "Sun", "Decrease", "transformative", "Simplifying and trimming excess now builds strength for later abundance.", "Sincerity matters more than lavish display; pruning distractions sharpens focus.", "Streamline commitments over the next 2–3 weeks.", "Cut low-ROI features, trim burn, and focus on two essential offerings.", "Let go of defensive pride and invest simple, heartfelt sincerity."],
    [42, "100011", "Yi", "Increase", "positive", "Favorable winds are at your back—invest boldly in growth and share gains generously.", "When momentum multiplies effort, act promptly on high-leverage moves and uplift others.", "High-leverage expansion window for the next 30 days.", "Double down on your highest-converting channel and launch meaningful upgrades.", "Invest time, affection, and shared dreams while goodwill is abundant."],
    [43, "111110", "Guai", "Breakthrough", "transformative", "Decisive resolution is due—state the truth openly without aggression or secrecy.", "A lingering issue must be settled cleanly; calm firmness beats angry confrontation.", "Make the clear call within the next 7–14 days.", "Announce the decision plainly, sunset dead projects, and hold firm.", "Be lovingly direct about a boundary or truth that can no longer wait."],
    [44, "011111", "Gou", "Coming to Meet", "cautious", "An unexpected influence enters—evaluate carefully before letting a short-term lure take over.", "Not every exciting encounter is meant to become permanent; spot small red flags early.", "Verify thoroughly over the next 7–14 days before signing.", "Vet sudden offers, partners, or shiny distractions against core strategy.", "Enjoy chemistry thoughtfully without rushing long-term promises."],
    [45, "000110", "Cui", "Gathering Together", "positive", "People and resources are converging—give them a clear unifying center and plan for edge cases.", "Crowds amplify both energy and friction; strong leadership prepares reserves before scaling.", "Excellent 2–4 week window for launches, events, and community drives.", "Host a focused webinar, launch campaign, or partnership summit with clear CTAs.", "Bring loved ones together around shared meaning while keeping boundaries clear."],
    [46, "011000", "Sheng", "Pushing Upward", "positive", "Steady, organic growth rises step by step—stay persistent and connect with mentors.", "Like a sapling growing through soil, consistent daily effort earns genuine sponsorship.", "Sustained upward climb over the next 1–3 months.", "Keep publishing, building proof, and proactively meeting senior decision-makers.", "Build intimacy steadily through consistent actions rather than rushing."],
    [47, "010110", "Kun", "Oppression (Exhaustion)", "challenging", "Resources feel squeezed and words fall flat—let calm endurance and deeds speak.", "Outer scarcity tests inner character; avoid bitter complaints and conserve strength for the turn.", "Ride out a tight 2–4 week stretch with disciplined patience.", "Focus strictly on cash-generating basics and prove value through concrete results.", "Avoid forcing verbal reassurance; quiet steadiness rebuilds trust over time."],
    [48, "011010", "Jing", "The Well", "positive", "Core value is deep and inexhaustible—maintain your fundamentals so others can draw from it.", "Towns change while the well remains; keep your craft sharp and ensure your rope reaches the water.", "Ongoing steady value; refresh systems over the next 2 weeks.", "Strengthen your flagship product, documentation, and repeatable core offer.", "Tend to the deep everyday roots of care that sustain long-term love."],
    [49, "101110", "Ge", "Revolution (Molting)", "transformative", "A genuine transformation is overdue—wait for readiness, then change cleanly and completely.", "Half-hearted change breeds distrust; when timing aligns, make the shift unmistakable and fair.", "Prepare carefully for 1–2 weeks, then execute decisively.", "Rebrand, overhaul pricing, or transition careers cleanly once evidence is lined up.", "Evolve old relationship patterns decisively rather than repeating expired scripts."],
    [50, "011101", "Ding", "The Cauldron", "positive", "Alchemical refinement is underway—combine quality ingredients to create lasting value.", "Nourish talent, honor craft, and let careful stewardship turn raw effort into prestige.", "Productive 3–6 week window for flagship creations.", "Launch your signature offering, elevate quality standards, and mentor allies.", "Cultivate shared warmth, mutual respect, and refined care."],
    [51, "100100", "Zhen", "The Arousing (Shock)", "transformative", "A sudden jolt wakes you up—stay composed and it becomes a catalyst for clarity.", "Thunder startles before bringing laughter; do not drop what matters most in the surprise.", "Expect an abrupt shift within days; steady nerves turn it to advantage.", "Treat unexpected market or org news as an opening to reposition fast.", "Stay calm during sudden emotional waves; honest dialogue restores equilibrium."],
    [52, "001001", "Gen", "Keeping Still (Mountain)", "neutral", "Stillness brings clarity—stop overreacting and anchor yourself in the present moment.", "Knowing when to pause is mastery; quiet your mind before taking the next step.", "Take 3–10 days of deliberate calm and minimal noise.", "Resist reactive pivots; protect deep-work blocks and finish what is in front of you.", "Pause anxious overthinking and be fully present without trying to control outcomes."],
    [53, "001011", "Jian", "Development (Gradual Progress)", "positive", "Patient, step-by-step progression leads to lasting success—skip no stages.", "Like wild geese advancing in order, organic milestones hold firm where shortcuts collapse.", "Steady compounding progress over the next 1–3 months.", "Build step by step: validate, onboard early users, collect proof, then scale.", "Let trust deepen naturally at a healthy, mutually respected pace."],
    [54, "110100", "Gui Mei", "The Marrying Maiden", "cautious", "Do not rush into a subordinate or lopsided arrangement driven by short-term impulse.", "Check long-term incentives and power dynamics before committing to an uneven deal.", "Slow down for 2–3 weeks and review terms carefully.", "Avoid signing lopsided contracts or taking a role with unclear authority.", "Honor your self-worth—healthy love is built on mutual equality, not chasing."],
    [55, "101100", "Feng", "Abundance", "positive", "Peak clarity and momentum are here—act decisively without worrying about tomorrow's ebb.", "Like the midday sun, high-output seasons do not last forever; harvest fully while light is bright.", "Peak 2–3 week action window—execute now.", "Ship your flagship launch, capture demand, and lock in key deals while hot.", "Celebrate fullness together wholeheartedly without borrowing future anxiety."],
    [56, "001101", "Lu", "The Wanderer", "cautious", "You are in transitional territory—travel light, stay courteous, and aim for small wins.", "Outsider status requires adaptability and modesty; avoid entangling yourself in local dramas.", "Transitional 2–4 week phase before settling.", "Test new markets or roles with lean experiments rather than heavy fixed costs.", "Keep expectations light and observant while navigating unfamiliar emotional terrain."],
    [57, "011011", "Xun", "The Gentle (Wind)", "positive", "Persistent, subtle influence penetrates further than force—repeat clear messages gently.", "Like wind shaping stone, consistent patient follow-through aligns people without triggering resistance.", "Build steady influence over the next 2–4 weeks.", "Use crisp, repeated follow-ups, helpful content, and tailored persuasion.", "Gentle consistency and attentive listening soften even guarded hearts."],
    [58, "110110", "Dui", "The Joyous (Lake)", "positive", "Openness, warmth, and honest exchange create genuine momentum and goodwill.", "True joy is grounded in integrity; uplifting conversation attracts allies and creative breakthroughs.", "Bright 1–3 week window for networking, sales, and collaboration.", "Host live demos, converse openly with customers, and share wins authentically.", "Prioritize laughter, candid sharing, and lighthearted emotional connection."],
    [59, "010011", "Huan", "Dispersion", "transformative", "Rigidity and stale barriers are dissolving—unite people around a larger shared vision.", "Break up frozen silos or self-centered habits so fresh energy can circulate freely again.", "Clearing window over the next 2–3 weeks.", "Simplify fragmented workflows and rally stakeholders around one clear mission.", "Dissolve cold walls with generous honesty and shared perspective."],
    [60, "110010", "Jie", "Limitation", "neutral", "Smart boundaries create freedom—set sustainable limits without becoming overly rigid.", "Unbounded effort leaks energy, while harsh rules breed rebellion; design clear, humane guardrails.", "Establish clean budgets and schedules within the next 7–10 days.", "Cap WIP limits, protect profit floors, and define clear project scope.", "Healthy boundaries protect intimacy rather than restricting it."],
    [61, "110011", "Zhong Fu", "Inner Truth", "positive", "Deep sincerity and alignment between words and deeds move even skeptical hearts.", "When your inner core is clear and prejudice-free, trust travels farther than clever tactics.", "Favorable 2–4 week window for high-trust commitments.", "Lead with transparent proof, honest pricing, and authentic customer stories.", "Speak from the heart without armor—truthful vulnerability deepens bonding."],
    [62, "001100", "Xiao Guo", "Preponderance of the Small", "cautious", "Favor small, careful actions over grand leaps—precision and humility protect your gains.", "Now is the season to fly close to the ground, tighten details, and stay slightly conservative.", "Keep moves small and low-risk for the next 2–3 weeks.", "Focus on minor high-certainty optimizations rather than sweeping bets.", "Show extra care in small thoughtful courtesies and avoid big ultimatums."],
    [63, "101010", "Ji Ji", "After Completion", "positive", "A major milestone is reached—stay alert now so complacency does not invite drift.", "Success is easiest to preserve right after achievement; build safeguards before small cracks widen.", "Strong present stability; reinforce defenses over the next 2–4 weeks.", "Document wins, automate monitoring, and guard against post-launch regression.", "Do not take harmony for granted—keep investing small daily care."],
    [64, "010101", "Wei Ji", "Before Completion", "transformative", "You are close to crossing the river—do not get careless in the final stretch.", "Everything is nearly aligned, yet the last 10% requires the sharpest focus and calm sequencing.", "Final push window over the next 1–3 weeks; double-check every step.", "Run thorough pre-launch QA, verify edge cases, and finish strong before celebrating.", "Be patient during the final bridge of trust—steady care brings it home."]
  ];

  const HEXAGRAMS = HEXAGRAM_TUPLES.map(
    ([id, binary, pinyin, name, valence, coreVerdict, deepFocus, timing, careerTip, loveTip]) => {
      const lowerBits = binary.slice(0, 3);
      const upperBits = binary.slice(3, 6);
      return {
        id,
        binary,
        symbol: String.fromCodePoint(0x4dc0 + id - 1),
        pinyin,
        name,
        upper: TRIGRAM_BITS[upperBits],
        lower: TRIGRAM_BITS[lowerBits],
        valence,
        coreVerdict,
        deepFocus,
        timing,
        careerTip,
        loveTip
      };
    }
  );

  const HEXAGRAM_BY_BINARY = Object.fromEntries(HEXAGRAMS.map((h) => [h.binary, h]));

  /**
   * Complete 22 Major Arcana Tarot Deck (0 - XXI)
   */
  const MAJOR_ARCANA = [
    {
      id: 0, roman: "0", name: "The Fool", glyph: "☀", element: "Air",
      uprightKeywords: ["Fresh Start", "Leap of Faith", "Freedom"],
      reversedKeywords: ["Recklessness", "Hesitation", "Unchecked Risk"],
      uprightValence: 1.5, reversedValence: -1.0,
      uprightVerdict: "A fresh chapter invites bold curiosity—take the first step before overthinking.",
      reversedVerdict: "Check your footing before leaping—impulse or fear of responsibility is clouding judgment.",
      uprightDeep: "Uncharted territory favors light baggage and openness to learning on the move.",
      reversedDeep: "You may be rushing blindly or stalling indefinitely; inspect the basic safety net first.",
      timing: "New opening begins within 7–14 days.",
      careerAction: "Launch a lean experiment or pitch an unconventional idea without waiting for total certainty.",
      loveAction: "Approach connection with playful openness and release rigid past scripts."
    },
    {
      id: 1, roman: "I", name: "The Magician", glyph: "∞", element: "Air",
      uprightKeywords: ["Mastery", "Resourcefulness", "Execution"],
      reversedKeywords: ["Scattered Energy", "Illusion", "Untapped Skill"],
      uprightValence: 2.0, reversedValence: -1.0,
      uprightVerdict: "Every tool you need is already on the table—turn intention into visible action now.",
      reversedVerdict: "Potential is being diluted by hesitation, mixed signals, or surface-level persuasion.",
      uprightDeep: "Skill, timing, and leverage align; focused execution converts vision into concrete proof.",
      reversedDeep: "Watch for slick promises (from others or yourself) that lack operational follow-through.",
      timing: "Prime execution window over the next 2 weeks.",
      careerAction: "Ship the tangible asset now and direct all channels toward one clear offer.",
      loveAction: "Translate warm words into unmistakable, proactive effort."
    },
    {
      id: 2, roman: "II", name: "The High Priestess", glyph: "☽", element: "Water",
      uprightKeywords: ["Intuition", "Hidden Truth", "Stillness"],
      reversedKeywords: ["Ignored Gut Feeling", "Secrets", "Noise"],
      uprightValence: 0.5, reversedValence: -0.7,
      uprightVerdict: "Not every fact is visible yet—listen to your quiet intuition before acting.",
      reversedVerdict: "You are overriding clear inner signals or missing unspoken subtext beneath the surface.",
      uprightDeep: "Patience reveals what aggressive questioning hides; observe patterns quietly.",
      reversedDeep: "Step away from external noise and verify unspoken assumptions before committing.",
      timing: "Wait 7–10 days for hidden details to surface.",
      careerAction: "Gather qualitative intelligence and inspect unwritten politics before locking terms.",
      loveAction: "Trust subtle emotional cues over rehearsed answers."
    },
    {
      id: 3, roman: "III", name: "The Empress", glyph: "♀", element: "Earth",
      uprightKeywords: ["Abundance", "Creation", "Nurturing"],
      reversedKeywords: ["Creative Block", "Overgiving", "Neglect"],
      uprightValence: 1.8, reversedValence: -0.6,
      uprightVerdict: "Fertile creative energy surrounds this path—nurture what you want to grow.",
      reversedVerdict: "Energy is leaking through burnout or over-accommodating others at your own expense.",
      uprightDeep: "Organic growth thrives on care, quality craft, and generous value creation.",
      reversedDeep: "Replenish your own reserves first; depleted roots cannot sustain rich fruit.",
      timing: "Steady blossoming over the next 3–6 weeks.",
      careerAction: "Invest in flagship quality, brand warmth, and customer delight that compounds.",
      loveAction: "Lead with affection, sensual presence, and shared comfort."
    },
    {
      id: 4, roman: "IV", name: "The Emperor", glyph: "♂", element: "Fire",
      uprightKeywords: ["Structure", "Authority", "Stability"],
      reversedKeywords: ["Rigidity", "Control Struggle", "Lack of Structure"],
      uprightValence: 1.4, reversedValence: -1.0,
      uprightVerdict: "Clear structure, firm boundaries, and decisive ownership unlock lasting results.",
      reversedVerdict: "Either excessive rigidity or missing discipline is creating unnecessary friction.",
      uprightDeep: "Replace ambiguity with written systems, clear accountability, and steady leadership.",
      reversedDeep: "Loosen unproductive control battles while rebuilding missing operational guardrails.",
      timing: "Anchor durable rules within the next 14 days.",
      careerAction: "Set clear pricing, SLAs, and non-negotiable scope boundaries.",
      loveAction: "Provide dependable follow-through without turning security into micromanagement."
    },
    {
      id: 5, roman: "V", name: "The Hierophant", glyph: "☩", element: "Earth",
      uprightKeywords: ["Tradition", "Mentorship", "Shared Values"],
      reversedKeywords: ["Outdated Rules", "Unconventional Path", "Dogma"],
      uprightValence: 0.8, reversedValence: 0.0,
      uprightVerdict: "Proven playbooks, credible mentors, and aligned institutions support your goal.",
      reversedVerdict: "Conventional templates no longer fit—question inherited rules and design your own.",
      uprightDeep: "Respecting established standards and learning from seasoned guides shortens the curve.",
      reversedDeep: "Break cleanly from habits kept only out of habit, while preserving core ethics.",
      timing: "Seek expert counsel within the next 2 weeks.",
      careerAction: "Adopt proven industry frameworks or partner with a respected institutional channel.",
      loveAction: "Clarify long-term values and shared commitments honestly."
    },
    {
      id: 6, roman: "VI", name: "The Lovers", glyph: "♊", element: "Air",
      uprightKeywords: ["Alignment", "Choice", "Partnership"],
      reversedKeywords: ["Misalignment", "Indecision", "Conflicting Values"],
      uprightValence: 1.6, reversedValence: -1.1,
      uprightVerdict: "A meaningful choice calls for full-hearted alignment with your true values.",
      reversedVerdict: "Split loyalties or value misalignment are stalling commitment—choose cleanly.",
      uprightDeep: "Genuine harmony arises when head and heart endorse the exact same direction.",
      reversedDeep: "Stop straddling two incompatible paths; indecision costs more than a clear yes or no.",
      timing: "Key decision point crystallizes within 10–21 days.",
      careerAction: "Pick the partner, niche, or offer you genuinely believe in and go all-in.",
      loveAction: "Choose mutual honesty and active commitment over ambiguous half-measures."
    },
    {
      id: 7, roman: "VII", name: "The Chariot", glyph: "♋", element: "Water",
      uprightKeywords: ["Victory", "Momentum", "Willpower"],
      reversedKeywords: ["Stalled Drive", "Scattered Direction", "Forcing"],
      uprightValence: 1.8, reversedValence: -0.9,
      uprightVerdict: "Focused drive and firm steering carry you decisively past competing obstacles.",
      reversedVerdict: "Spinning wheels signal conflicting goals—re-align direction before pressing the gas.",
      uprightDeep: "Harness opposing forces under one clear destination; confidence plus discipline wins.",
      reversedDeep: "Slow down long enough to check which rein is pulling off-course.",
      timing: "Fast-moving 2–3 week sprint window.",
      careerAction: "Commit to one aggressive target and cut every competing distraction.",
      loveAction: "Move forward together toward a shared goal rather than pulling in opposite directions."
    },
    {
      id: 8, roman: "VIII", name: "Strength", glyph: "♌", element: "Fire",
      uprightKeywords: ["Courage", "Calm Mastery", "Compassion"],
      reversedKeywords: ["Self-Doubt", "Impatience", "Emotional Fatigue"],
      uprightValence: 1.6, reversedValence: -0.8,
      uprightVerdict: "Gentle composure and quiet courage achieve far more than brute force.",
      reversedVerdict: "Self-doubt or frayed nerves are sapping your natural resilience—rebuild calm first.",
      uprightDeep: "True power tames volatility through patience, warmth, and steady self-command.",
      reversedDeep: "Treat yourself with steadier grace before reacting to outside pressure.",
      timing: "Steady mastery unfolds over the next 2–4 weeks.",
      careerAction: "Handle high-stakes negotiations with calm poise and unshakeable preparation.",
      loveAction: "Lead with empathetic patience rather than reactive defensiveness."
    },
    {
      id: 9, roman: "IX", name: "The Hermit", glyph: "♍", element: "Earth",
      uprightKeywords: ["Clarity", "Solitude", "Deep Wisdom"],
      reversedKeywords: ["Isolation", "Over-Withdrawal", "Avoiding Feedback"],
      uprightValence: 0.4, reversedValence: -0.7,
      uprightVerdict: "Step back from the crowd—quiet reflection reveals the exact next milestone.",
      reversedVerdict: "Solitude is tipping into unproductive isolation—reconnect with one trusted voice.",
      uprightDeep: "Your lantern illuminates only the next step, which is all you need to walk wisely.",
      reversedDeep: "Stop ruminating alone in loops; test your assumptions against grounded reality.",
      timing: "Take 5–14 days for focused, uninterrupted deep work.",
      careerAction: "Audit your core thesis quietly before announcing your next move.",
      loveAction: "Give honest reflection to what you truly want rather than seeking quick validation."
    },
    {
      id: 10, roman: "X", name: "Wheel of Fortune", glyph: "☸", element: "Fire",
      uprightKeywords: ["Turning Point", "Destiny", "Momentum Shift"],
      reversedKeywords: ["Resistance to Change", "Delay", "Repeating Cycle"],
      uprightValence: 1.4, reversedValence: -0.8,
      uprightVerdict: "A decisive cycle shift is underway—ride the turn with agility and readiness.",
      reversedVerdict: "Fighting a natural transition or repeating an old habit is delaying relief.",
      uprightDeep: "External timing is pivoting in your favor; stay centered at the hub while things move.",
      reversedDeep: "Spot the recurring pattern you keep re-entering and change one concrete lever.",
      timing: "Noticeable inflection point within 1–4 weeks.",
      careerAction: "Prepare adaptable offers to capture sudden demand shifts quickly.",
      loveAction: "Welcome a fresh chapter instead of replaying yesterday's dynamic."
    },
    {
      id: 11, roman: "XI", name: "Justice", glyph: "♎", element: "Air",
      uprightKeywords: ["Fairness", "Truth", "Accountability"],
      reversedKeywords: ["Bias", "Unbalanced Terms", "Avoidance"],
      uprightValence: 0.9, reversedValence: -1.1,
      uprightVerdict: "Objective facts and fair agreements prevail—keep every detail clean and documented.",
      reversedVerdict: "An imbalance or unacknowledged blind spot must be corrected before progress holds.",
      uprightDeep: "Cause and effect are operating visibly; integrity pays direct dividends here.",
      reversedDeep: "Re-read fine print and face uncomfortable numbers squarely rather than rationalizing.",
      timing: "Formal decision or settlement within 2–4 weeks.",
      careerAction: "Audit contracts, margins, and deliverables with complete transparency.",
      loveAction: "Seek fair give-and-take and own your half of the equation cleanly."
    },
    {
      id: 12, roman: "XII", name: "The Hanged Man", glyph: "♆", element: "Water",
      uprightKeywords: ["New Perspective", "Pause", "Strategic Surrender"],
      reversedKeywords: ["Stalling", "Martyrdom", "Indecision"],
      uprightValence: 0.1, reversedValence: -1.0,
      uprightVerdict: "Invert your usual angle—a deliberate pause unlocks insight that forcing cannot.",
      reversedVerdict: "You are hanging in limbo past its useful point—release futile waiting and act.",
      uprightDeep: "Viewing the problem upside down reveals an elegant workaround hiding in plain sight.",
      reversedDeep: "Stop sacrificing your priorities for a situation that refuses to reciprocate.",
      timing: "Reframe over 7–14 days before resuming speed.",
      careerAction: "Flip your pricing, positioning, or distribution assumption to test a smarter model.",
      loveAction: "Step into the other person's viewpoint while refusing one-sided sacrifice."
    },
    {
      id: 13, roman: "XIII", name: "Death", glyph: "♏", element: "Water",
      uprightKeywords: ["Clean Ending", "Rebirth", "Transformation"],
      reversedKeywords: ["Clinging", "Slow Transition", "Fear of Letting Go"],
      uprightValence: 0.2, reversedValence: -1.0,
      uprightVerdict: "An old phase is completing cleanly so a stronger, truer chapter can begin.",
      reversedVerdict: "Holding onto an expired chapter is blocking the renewal waiting right behind it.",
      uprightDeep: "What leaves now has already fulfilled its purpose; release it cleanly to reclaim energy.",
      reversedDeep: "Prolonging an inevitable transition only drains momentum; close the loop kindly.",
      timing: "Major closure and reset across the next 3–6 weeks.",
      careerAction: "Sunset legacy drag—outdated products, dead leads, or misaligned roles—without delay.",
      loveAction: "Let an outdated dynamic transform fully rather than patching over cracks."
    },
    {
      id: 14, roman: "XIV", name: "Temperance", glyph: "♐", element: "Fire",
      uprightKeywords: ["Balance", "Alchemy", "Steady Pace"],
      reversedKeywords: ["Extremes", "Impatience", "Friction"],
      uprightValence: 1.4, reversedValence: -0.7,
      uprightVerdict: "Measured synthesis and patient pacing blend contrasting pieces into lasting harmony.",
      reversedVerdict: "All-or-nothing swings are destabilizing progress—restore middle-ground rhythm.",
      uprightDeep: "Combine bold ambition with calm sustainability; gradual integration produces durable mastery.",
      reversedDeep: "Dial back extremes in workload, spending, or emotional reactivity immediately.",
      timing: "Harmonious integration over the next 2–6 weeks.",
      careerAction: "Pair creative experimentation with disciplined weekly operating cadence.",
      loveAction: "Meet in the middle with patience, warmth, and steady emotional regulation."
    },
    {
      id: 15, roman: "XV", name: "The Devil", glyph: "♑", element: "Earth",
      uprightKeywords: ["Attachment", "Temptation", "Shadow Awareness"],
      reversedKeywords: ["Liberation", "Breaking Free", "Reclaimed Power"],
      uprightValence: -1.3, reversedValence: 0.8,
      uprightVerdict: "Notice what golden cage, habit, or short-term lure is quietly controlling your choices.",
      reversedVerdict: "You are ready to slip loose from an unhealthy cycle and reclaim full agency.",
      uprightDeep: "The chains are looser than they look; naming the attachment strips away half its grip.",
      reversedDeep: "Follow through on your newfound clarity by removing the old triggers permanently.",
      timing: "Break the unhelpful pattern within the next 7–14 days.",
      careerAction: "Avoid golden-handcuff deals, vanity metrics, or predatory short-term contracts.",
      loveAction: "Distinguish genuine care from anxious attachment or power games."
    },
    {
      id: 16, roman: "XVI", name: "The Tower", glyph: "⚡", element: "Fire",
      uprightKeywords: ["Sudden Truth", "Shake-Up", "Breakthrough"],
      reversedKeywords: ["Delayed Shift", "Internal Reset", "Averted Crisis"],
      uprightValence: -1.4, reversedValence: -0.5,
      uprightVerdict: "A fragile illusion is breaking open—embrace the truth fast to rebuild on bedrock.",
      reversedVerdict: "You sense the cracks early—initiate a controlled rebuild before outside force does.",
      uprightDeep: "What collapses was never strong enough to hold your next level; clarity rises from the dust.",
      reversedDeep: "Act on early warning signals proactively so disruption becomes clean renewal.",
      timing: "Abrupt realization or pivot within 1–3 weeks.",
      careerAction: "Stress-test single points of failure and pivot transparently without denial.",
      loveAction: "Welcome radical honesty even if it shakes comfortable illusions."
    },
    {
      id: 17, roman: "XVII", name: "The Star", glyph: "✦", element: "Air",
      uprightKeywords: ["Hope", "Renewal", "Clear Vision"],
      reversedKeywords: ["Discouragement", "Lost Faith", "Fatigue"],
      uprightValence: 1.9, reversedValence: -0.5,
      uprightVerdict: "Calm renewal and unmistakable inspiration confirm you are moving toward your true north.",
      reversedVerdict: "Temporary fatigue has dimmed your optimism—reconnect with why this mattered originally.",
      uprightDeep: "After pressure comes healing clarity; trust steady authentic output over hype.",
      reversedDeep: "Lower unrealistic perfectionism so joy and confidence can return naturally.",
      timing: "Bright, restorative 3–8 week horizon.",
      careerAction: "Build visibly around your long-term mission—authentic positioning attracts ideal allies.",
      loveAction: "Share open-hearted hope and gentle vulnerability."
    },
    {
      id: 18, roman: "XVIII", name: "The Moon", glyph: "☾", element: "Water",
      uprightKeywords: ["Mystery", "Subconscious", "Fog"],
      reversedKeywords: ["Clearing Fog", "Truth Revealed", "Easing Anxiety"],
      uprightValence: -0.8, reversedValence: 0.6,
      uprightVerdict: "Shadows look larger than reality right now—verify facts before reacting to fear.",
      reversedVerdict: "Confusion is lifting—hidden dynamics are becoming clear enough to act wisely.",
      uprightDeep: "Walk steadily along the visible path without projecting worst-case stories into the mist.",
      reversedDeep: "Use emerging clarity to close open loops and dissolve lingering doubt.",
      timing: "Fog clears significantly within 1–3 weeks.",
      careerAction: "Validate assumptions with real customer data instead of guessing in the dark.",
      loveAction: "Ask gentle clarifying questions instead of assuming unspoken rejection."
    },
    {
      id: 19, roman: "XIX", name: "The Sun", glyph: "☼", element: "Fire",
      uprightKeywords: ["Success", "Joy", "Vitality"],
      reversedKeywords: ["Delayed Win", "Over-Optimism", "Muted Joy"],
      uprightValence: 2.0, reversedValence: 0.6,
      uprightVerdict: "Radiant clarity, warmth, and tangible success strongly support moving forward.",
      reversedVerdict: "The underlying outcome remains bright, though minor delays or ego check-ins need care.",
      uprightDeep: "Openness and enthusiasm magnetize support; step confidently into full visibility.",
      reversedDeep: "Keep expectations grounded in details so small delays do not dim a real win.",
      timing: "High-energy breakthrough within the next 2–4 weeks.",
      careerAction: "Showcase your results boldly, launch publicly, and celebrate wins with your network.",
      loveAction: "Bring playfulness, transparency, and wholehearted warmth to the forefront."
    },
    {
      id: 20, roman: "XX", name: "Judgement", glyph: "♇", element: "Fire",
      uprightKeywords: ["Awakening", "Calling", "Renewal"],
      reversedKeywords: ["Self-Criticism", "Second-Guessing", "Missed Call"],
      uprightValence: 1.5, reversedValence: -0.6,
      uprightVerdict: "A higher calling is sounding—forgive past missteps and step up decisively.",
      reversedVerdict: "Harsh self-doubt is muffling a clear upgrade—stop over-auditing past mistakes.",
      uprightDeep: "Past experience now synthesizes into purpose; answer the invitation without shrinking.",
      reversedDeep: "Release guilt and perfectionism so you can act on what you already know is right.",
      timing: "Defining pivot window over the next 2–4 weeks.",
      careerAction: "Elevate to your next tier of work and claim the role your track record justifies.",
      loveAction: "Have the honest watershed conversation that lifts the relationship to a new level."
    },
    {
      id: 21, roman: "XXI", name: "The World", glyph: "◯", element: "Earth",
      uprightKeywords: ["Completion", "Fulfillment", "Global Reach"],
      reversedKeywords: ["Unfinished 10%", "Delayed Closure", "Near Finish"],
      uprightValence: 2.0, reversedValence: 0.3,
      uprightVerdict: "A full cycle reaches rewarding completion—harvest the win and prepare for a larger stage.",
      reversedVerdict: "You are 90% there—close the final loose ends before jumping to the next venture.",
      uprightDeep: "Integration, mastery, and cross-border reach align; celebrate how far you have come.",
      reversedDeep: "Identify the one unshipped detail holding back closure and finish it cleanly.",
      timing: "Fulfilling milestone lands within 2–6 weeks.",
      careerAction: "Package your proven system for a wider global market and close the current milestone.",
      loveAction: "Honor a deep sense of wholeness and build shared horizons together."
    }
  ];

  // --- Core Logic ---

  function tossThreeCoins(rng) {
    const r = rng || Math.random;
    const coins = [0, 1, 2].map(() => (r() < 0.5 ? 2 : 3)); // 2 = Yin/Tails, 3 = Yang/Heads
    const value = coins[0] + coins[1] + coins[2]; // 6, 7, 8, 9
    return { coins, value };
  }

  function resolveIChingLines(lines) {
    if (!Array.isArray(lines) || lines.length !== 6) {
      throw new Error("I Ching requires exactly 6 line values (6, 7, 8, or 9)");
    }
    const primaryBits = lines
      .map((v) => {
        if (![6, 7, 8, 9].includes(v)) throw new Error("Invalid line value: " + v);
        return v === 7 || v === 9 ? "1" : "0";
      })
      .join("");
    const movingLines = [];
    const relatingBits = lines
      .map((v, idx) => {
        if (v === 6) {
          movingLines.push(idx + 1);
          return "1";
        }
        if (v === 9) {
          movingLines.push(idx + 1);
          return "0";
        }
        return v === 7 ? "1" : "0";
      })
      .join("");

    const primary = HEXAGRAM_BY_BINARY[primaryBits];
    const relating = movingLines.length > 0 ? HEXAGRAM_BY_BINARY[relatingBits] : null;
    return { lines, primary, relating, movingLines };
  }

  function drawTarotSpread(rng) {
    const r = rng || Math.random;
    const pool = MAJOR_ARCANA.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const positions = ["Situation", "Obstacle", "Guidance"];
    return positions.map((position, idx) => {
      const card = pool[idx];
      const reversed = r() < 0.35;
      return { position, card, reversed };
    });
  }

  function synthesizeTarotReading(spread, topic) {
    const weights = [0.8, 0.9, 1.5];
    let total = 0;
    let wSum = 0;
    spread.forEach((item, idx) => {
      const val = item.reversed ? item.card.reversedValence : item.card.uprightValence;
      const eff = idx === 1 ? val * 0.7 : val;
      total += eff * weights[idx];
      wSum += weights[idx];
    });
    const avg = total / wSum;
    const guide = spread[2];
    const guideVerdict = guide.reversed ? guide.card.reversedVerdict : guide.card.uprightVerdict;

    let stance = "Balanced turning point";
    if (avg >= 1.1) stance = "Strong green light";
    else if (avg >= 0.35) stance = "Favorable with smart adjustments";
    else if (avg <= -0.75) stance = "Pause and recalibrate first";
    else if (avg < 0) stance = "Proceed carefully—hidden friction ahead";

    const coreVerdict = `${stance}: ${guideVerdict}`;
    const deepAnalysis = spread
      .map((item) => {
        const ori = item.reversed ? "Reversed" : "Upright";
        const body = item.reversed ? item.card.reversedDeep : item.card.uprightDeep;
        return `${item.position} (${item.card.roman} ${item.card.name}, ${ori}): ${body}`;
      })
      .join(" ");

    const timingWindow = `Primary Window: ${guide.card.timing} Watch the transition from ${spread[0].card.name} through ${spread[1].card.name} before committing irreversible resources.`;
    const actionPlan =
      topic === "love"
        ? `Love & Relationship Action Plan: (1) Acknowledge ${spread[0].card.name}: ${spread[0].card.loveAction} (2) Clear the ${spread[1].card.name} block: ${spread[1].card.loveAction} (3) Anchor in ${spread[2].card.name}: ${spread[2].card.loveAction}`
        : `Career & Strategy Action Plan: (1) Ground ${spread[0].card.name}: ${spread[0].card.careerAction} (2) Resolve ${spread[1].card.name}: ${spread[1].card.careerAction} (3) Execute ${spread[2].card.name}: ${spread[2].card.careerAction}`;
    const followUp = `Follow-Up Lens: After acting on ${guide.card.name} (${guide.reversed ? "Reversed" : "Upright"}), revisit in 14 days and ask: "What concrete shift appeared once I resolved the ${spread[1].card.name} obstacle?"`;

    return { coreVerdict, deepAnalysis, timingWindow, actionPlan, followUp };
  }

  function synthesizeIChingReading(result, topic) {
    const { primary, relating, movingLines } = result;
    const coreVerdict = relating
      ? `Hexagram ${primary.id} (${primary.name}) shifting to ${relating.id} (${relating.name}): ${primary.coreVerdict}`
      : `Hexagram ${primary.id} (${primary.name}): ${primary.coreVerdict}`;

    const movingText = movingLines.length
      ? `Changing lines at position(s) ${movingLines.join(", ")} pivot the trajectory toward Hexagram ${relating.id} (${relating.name} — ${relating.upper} over ${relating.lower}): ${relating.deepFocus}`
      : `No moving lines appeared, signaling a stable, self-contained pattern where ${primary.name} holds steady without sudden external reversal.`;

    const deepAnalysis = `Primary Hexagram ${primary.id} ${primary.name} (${primary.pinyin}, ${primary.upper} above ${primary.lower}): ${primary.deepFocus} ${movingText}`;
    const timingWindow = relating
      ? `Now: ${primary.timing} Transition Phase (${relating.name}): ${relating.timing}`
      : `Momentum Window: ${primary.timing}`;
    const actionPlan =
      topic === "love"
        ? `Love & Relationship Plan: ${primary.loveTip}${relating ? " As conditions shift toward " + relating.name + ": " + relating.loveTip : ""}`
        : `Career & Decision Plan: ${primary.careerTip}${relating ? " Next phase (" + relating.name + "): " + relating.careerTip : ""}`;
    const followUp = `Follow-Up Reading Prompt: Once you complete the first concrete step of ${primary.name}, check back in 10–14 days with a focused follow-up on "${relating ? relating.name : primary.name} execution risk" rather than re-casting the identical question today.`;

    return { coreVerdict, deepAnalysis, timingWindow, actionPlan, followUp };
  }

  /**
   * Deterministic license / unlock code validator (format: ORACLE-XXXX-XXXX where last 4 chars = mod-36 checksum).
   * Enables offline verification of Creem / manual fulfillment unlock keys without exposing any secret API token.
   */
  function computeCodeChecksum(body) {
    const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let h = 2166136261;
    const salted = "ORACLEDESK_V1::" + body;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += alphabet[(h >>> (i * 5)) % 36];
    }
    return out;
  }

  function generateUnlockCode(seed4) {
    const clean = String(seed4 || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4)
      .padEnd(4, "X");
    return `ORACLE-${clean}-${computeCodeChecksum(clean)}`;
  }

  function isValidUnlockCode(code) {
    const raw = String(code || "").trim().toUpperCase();
    const m = /^ORACLE-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(raw);
    if (!m) return false;
    return computeCodeChecksum(m[1]) === m[2];
  }

  // --- Browser UI Controller ---
  function initBrowser() {
    if (typeof document === "undefined") return;

    const $ = (id) => document.getElementById(id);
    const state = {
      mode: "iching",
      ichingLines: [],
      tarotPicks: [],
      tarotDeckOrder: [],
      lastReading: null,
      unlocked: false
    };

    function showToast(msg) {
      const el = $("toast");
      el.textContent = msg;
      el.classList.remove("hidden");
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
    }

    function syncPaywallUI() {
      const wrap = $("paywallWrap");
      const badge = $("accessBadge");
      if (state.unlocked) {
        wrap.classList.remove("locked");
        badge.textContent = "Full Access Unlocked";
        badge.classList.add("unlocked");
      } else {
        wrap.classList.add("locked");
        badge.textContent = `Free Tier · Deep Report $${APP_CONFIG.priceUsd.toFixed(2)}`;
        badge.classList.remove("unlocked");
      }
    }

    // Check URL query (?license=ORACLE-...) or persisted localStorage license
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("license") || params.get("creem_key");
      if (urlCode && isValidUnlockCode(urlCode)) {
        localStorage.setItem(APP_CONFIG.storageKey, urlCode.trim().toUpperCase());
        state.unlocked = true;
      } else {
        const saved = localStorage.getItem(APP_CONFIG.storageKey);
        if (saved && isValidUnlockCode(saved)) {
          state.unlocked = true;
        }
      }
    } catch (_e) {
      // Ignore storage restrictions
    }

    // Populate Creem checkout link + verified crypto fallback addresses
    $("creemCheckoutBtn").href = APP_CONFIG.creemCheckoutUrl;
    const cryptoRows = [
      { label: "OKX UID (Zero-Fee Internal Transfer)", value: APP_CONFIG.fallbackPayment.okxUid },
      { label: "USDT · TRON (TRC20)", value: APP_CONFIG.fallbackPayment.usdtTrc20 },
      { label: "USDT · BNB Smart Chain (BEP20)", value: APP_CONFIG.fallbackPayment.usdtBep20 }
    ];
    $("cryptoAddresses").innerHTML = cryptoRows
      .map(
        (r, i) => `
        <div class="addr-item">
          <div>
            <div style="font-size:12px;color:var(--muted);">${r.label}</div>
            <div class="addr-code">${r.value}</div>
          </div>
          <button class="btn" type="button" data-copy-idx="${i}" style="padding:6px 10px;font-size:12px;">Copy</button>
        </div>`
      )
      .join("");
    $("cryptoAddresses").querySelectorAll("button[data-copy-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = cryptoRows[Number(btn.dataset.copyIdx)].value;
        navigator.clipboard.writeText(val).then(
          () => showToast("Copied payment address"),
          () => showToast("Copy failed — please copy manually")
        );
      });
    });

    // Prompt chips
    $("promptChips").querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        $("questionInput").value = chip.textContent;
        $("topicSelect").value = chip.dataset.topic || "general";
      });
    });

    // Mode tabs
    function setMode(mode) {
      state.mode = mode;
      $("tabIching").classList.toggle("active", mode === "iching");
      $("tabTarot").classList.toggle("active", mode === "tarot");
      $("tabIching").setAttribute("aria-selected", String(mode === "iching"));
      $("tabTarot").setAttribute("aria-selected", String(mode === "tarot"));
      $("ichingPanel").classList.toggle("hidden", mode !== "iching");
      $("tarotPanel").classList.toggle("hidden", mode !== "tarot");
      $("resultSection").classList.add("hidden");
    }
    $("tabIching").addEventListener("click", () => setMode("iching"));
    $("tabTarot").addEventListener("click", () => setMode("tarot"));

    // --- I Ching UI ---
    function renderHexBuilder() {
      const builder = $("hexBuilder");
      const rows = [];
      // Render Line 6 at top down to Line 1 at bottom
      for (let i = 5; i >= 0; i--) {
        const val = state.ichingLines[i];
        let barCls = "empty";
        let tag = "Pending";
        let moving = false;
        if (val === 6) { barCls = "yin"; tag = "6 · Old Yin ✕"; moving = true; }
        else if (val === 7) { barCls = "yang"; tag = "7 · Yang"; }
        else if (val === 8) { barCls = "yin"; tag = "8 · Yin"; }
        else if (val === 9) { barCls = "yang"; tag = "9 · Old Yang ○"; moving = true; }
        rows.push(`
          <div class="hex-line-row">
            <span class="line-idx">Line ${i + 1}</span>
            <div class="line-bar ${barCls}"></div>
            <span class="line-tag ${moving ? "moving" : ""}">${tag}</span>
          </div>`);
      }
      builder.innerHTML = rows.join("");
      const nextLine = state.ichingLines.length + 1;
      if (nextLine <= 6) {
        $("tossOneBtn").disabled = false;
        $("tossOneBtn").textContent = `Toss 3 Coins (Line ${nextLine} of 6)`;
      } else {
        $("tossOneBtn").disabled = true;
        $("tossOneBtn").textContent = "All 6 Lines Cast";
      }
    }

    function animateCoins(coins) {
      const nodes = $("coinsDisplay").querySelectorAll(".coin");
      nodes.forEach((node, idx) => {
        node.classList.remove("spinning");
        void node.offsetWidth;
        node.classList.add("spinning");
        node.textContent = coins[idx] === 3 ? "YANG 3" : "YIN 2";
      });
    }

    function finishIChing() {
      const topic = $("topicSelect").value;
      const question = $("questionInput").value.trim() || "What deserves my focus right now?";
      const res = resolveIChingLines(state.ichingLines);
      const reading = synthesizeIChingReading(res, topic);
      state.lastReading = { type: "iching", question, topic, res, reading };

      const relBadge = res.relating
        ? `<div style="margin-top:6px;font-size:13px;color:var(--gold);">Changing Lines: ${res.movingLines.join(", ")} → Relating Hexagram ${res.relating.symbol} #${res.relating.id} ${res.relating.name}</div>`
        : `<div style="margin-top:6px;font-size:13px;color:var(--muted);">Unchanging Hexagram · Stable Energy</div>`;

      $("resultHero").innerHTML = `
        <div class="hex-symbol-big" aria-label="Hexagram Symbol">${res.primary.symbol}</div>
        <div>
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);">King Wen #${res.primary.id} · ${res.primary.pinyin}</div>
          <h2 class="serif" style="margin:2px 0 4px;">${res.primary.name}</h2>
          <div style="font-size:13px;color:var(--muted);">Upper Trigram: ${res.primary.upper} · Lower Trigram: ${res.primary.lower}</div>
          ${relBadge}
        </div>`;

      $("coreVerdict").textContent = reading.coreVerdict;
      $("resultMeta").textContent = `Question: "${question}"`;
      $("deepAnalysisText").textContent = reading.deepAnalysis;
      $("timingWindowText").textContent = reading.timingWindow;
      $("actionPlanText").textContent = reading.actionPlan;
      $("followUpText").textContent = reading.followUp;

      $("resultSection").classList.remove("hidden");
      syncPaywallUI();
      $("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    $("tossOneBtn").addEventListener("click", () => {
      if (state.ichingLines.length >= 6) return;
      const { coins, value } = tossThreeCoins();
      animateCoins(coins);
      state.ichingLines.push(value);
      $("coinStatus").textContent = `Line ${state.ichingLines.length} cast: ${coins.join(" + ")} = ${value}`;
      renderHexBuilder();
      if (state.ichingLines.length === 6) finishIChing();
    });

    $("tossAllBtn").addEventListener("click", () => {
      state.ichingLines = [];
      let lastCoins = [3, 2, 3];
      for (let i = 0; i < 6; i++) {
        const t = tossThreeCoins();
        state.ichingLines.push(t.value);
        lastCoins = t.coins;
      }
      animateCoins(lastCoins);
      $("coinStatus").textContent = `Cast complete: lines [${state.ichingLines.join(", ")}]`;
      renderHexBuilder();
      finishIChing();
    });

    $("resetIchingBtn").addEventListener("click", () => {
      state.ichingLines = [];
      $("coinStatus").textContent = "Ready to cast Line 1 (bottom line).";
      $("resultSection").classList.add("hidden");
      renderHexBuilder();
    });

    // --- Tarot UI ---
    function initTarotDeck() {
      state.tarotPicks = [];
      state.tarotDeckOrder = MAJOR_ARCANA.slice().sort(() => Math.random() - 0.5);
      const deckEl = $("tarotDeck");
      deckEl.innerHTML = state.tarotDeckOrder
        .map(
          (_c, idx) =>
            `<button class="deck-card" type="button" data-idx="${idx}" aria-label="Tarot card ${idx + 1}">✦</button>`
        )
        .join("");

      deckEl.querySelectorAll(".deck-card").forEach((btn) => {
        btn.addEventListener("click", () => pickTarotCard(Number(btn.dataset.idx), btn));
      });
      renderTarotSlots();
      $("tarotPickHint").textContent = "Pick 3 cards below (Situation · Obstacle · Guidance).";
    }

    function renderTarotSlots() {
      const roles = ["1 · Situation", "2 · Obstacle", "3 · Guidance"];
      $("tarotSlots").innerHTML = roles
        .map((role, idx) => {
          const picked = state.tarotPicks[idx];
          if (!picked) {
            return `
              <div class="tarot-slot">
                <div class="slot-role">${role}</div>
                <div style="font-size:28px;color:rgba(255,255,255,0.16);">✦</div>
                <div class="tarot-kw">Awaiting draw</div>
              </div>`;
          }
          const kws = picked.reversed ? picked.card.reversedKeywords : picked.card.uprightKeywords;
          return `
            <div class="tarot-slot revealed">
              <div class="slot-role">${role}</div>
              <div class="tarot-glyph ${picked.reversed ? "reversed" : ""}">${picked.card.glyph}</div>
              <div class="tarot-title serif">${picked.card.roman}. ${picked.card.name}</div>
              <span class="orient-badge ${picked.reversed ? "reversed" : "upright"}">${picked.reversed ? "Reversed" : "Upright"}</span>
              <div class="tarot-kw">${kws.join(" · ")}</div>
            </div>`;
        })
        .join("");
    }

    function finishTarot() {
      const topic = $("topicSelect").value;
      const question = $("questionInput").value.trim() || "What deserves my focus right now?";
      const reading = synthesizeTarotReading(state.tarotPicks, topic);
      state.lastReading = { type: "tarot", question, topic, spread: state.tarotPicks, reading };

      const summaryPills = state.tarotPicks
        .map((p) => `${p.position}: <strong>${p.card.roman} ${p.card.name}</strong> (${p.reversed ? "Reversed" : "Upright"})`)
        .join(" &nbsp;·&nbsp; ");

      $("resultHero").innerHTML = `
        <div class="hex-symbol-big" aria-label="Tarot Spread Emblem">✦</div>
        <div>
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);">3-Card Major Arcana Spread</div>
          <h2 class="serif" style="margin:2px 0 6px;">${state.tarotPicks.map((p) => p.card.name).join(" · ")}</h2>
          <div style="font-size:13px;color:var(--muted);">${summaryPills}</div>
        </div>`;

      $("coreVerdict").textContent = reading.coreVerdict;
      $("resultMeta").textContent = `Question: "${question}"`;
      $("deepAnalysisText").textContent = reading.deepAnalysis;
      $("timingWindowText").textContent = reading.timingWindow;
      $("actionPlanText").textContent = reading.actionPlan;
      $("followUpText").textContent = reading.followUp;

      $("resultSection").classList.remove("hidden");
      syncPaywallUI();
      $("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function pickTarotCard(idx, btnEl) {
      if (state.tarotPicks.length >= 3 || btnEl.classList.contains("picked")) return;
      btnEl.classList.add("picked");
      const positions = ["Situation", "Obstacle", "Guidance"];
      const card = state.tarotDeckOrder[idx];
      const reversed = Math.random() < 0.35;
      state.tarotPicks.push({ position: positions[state.tarotPicks.length], card, reversed });
      renderTarotSlots();
      const left = 3 - state.tarotPicks.length;
      $("tarotPickHint").textContent = left > 0 ? `Pick ${left} more card(s).` : "Spread complete.";
      if (left === 0) finishTarot();
    }

    $("tarotQuickBtn").addEventListener("click", () => {
      initTarotDeck();
      const btns = Array.from($("tarotDeck").querySelectorAll(".deck-card"));
      for (let i = 0; i < 3; i++) {
        pickTarotCard(i, btns[i]);
      }
    });

    $("tarotResetBtn").addEventListener("click", () => {
      $("resultSection").classList.add("hidden");
      initTarotDeck();
    });

    // Shareable Result Card Copy
    $("copyShareBtn").addEventListener("click", () => {
      if (!state.lastReading) return;
      const lr = state.lastReading;
      let text = "";
      if (lr.type === "iching") {
        const rel = lr.res.relating
          ? ` -> ${lr.res.relating.symbol} #${lr.res.relating.id} ${lr.res.relating.name}`
          : "";
        text = [
          `☯ OracleDesk I Ching Reading`,
          `Question: ${lr.question}`,
          `Draw: ${lr.res.primary.symbol} Hexagram #${lr.res.primary.id} ${lr.res.primary.name} (${lr.res.primary.pinyin})${rel}`,
          `Core Verdict: ${lr.reading.coreVerdict}`
        ].join("\n");
      } else {
        const cards = lr.spread
          .map((p) => `${p.position}: ${p.card.roman} ${p.card.name} (${p.reversed ? "Reversed" : "Upright"})`)
          .join(" | ");
        text = [
          `✦ OracleDesk 3-Card Tarot Reading`,
          `Question: ${lr.question}`,
          `Spread: ${cards}`,
          `Core Verdict: ${lr.reading.coreVerdict}`
        ].join("\n");
      }
      navigator.clipboard.writeText(text).then(
        () => showToast("Shareable result card copied to clipboard"),
        () => showToast("Copy failed — please copy manually")
      );
    });

    // Unlock code handler
    $("unlockBtn").addEventListener("click", () => {
      const code = $("licenseInput").value.trim().toUpperCase();
      if (isValidUnlockCode(code)) {
        state.unlocked = true;
        try {
          localStorage.setItem(APP_CONFIG.storageKey, code);
        } catch (_e) {
          // ignore
        }
        syncPaywallUI();
        showToast("Deep reading unlocked! Thank you for supporting OracleDesk.");
      } else {
        showToast("Invalid unlock code. Check your Creem receipt or USDT confirmation.");
      }
    });

    renderHexBuilder();
    initTarotDeck();
    syncPaywallUI();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowser);
    } else {
      initBrowser();
    }
  }

  // Export for Node.js verification & tooling
  const api = {
    APP_CONFIG,
    TRIGRAM_BITS,
    HEXAGRAMS,
    HEXAGRAM_BY_BINARY,
    MAJOR_ARCANA,
    tossThreeCoins,
    resolveIChingLines,
    drawTarotSpread,
    synthesizeIChingReading,
    synthesizeTarotReading,
    computeCodeChecksum,
    generateUnlockCode,
    isValidUnlockCode
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.OracleDesk = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
