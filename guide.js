// Retrieve only published answers. A local model, when available, can select
// a topic for paraphrased questions but never writes the displayed copy.
(() => {
  const guide = document.querySelector('.guide');
  const input = guide.querySelector('input');
  const output = guide.querySelector('.answer');
  const topics = [
    ['Cloudflare', 'cloudflare ship shipped launch launched certificate alerts security internship', 'Jenny led Certificate Transparency Monitoring from beta to general availability at Cloudflare. During the first six days, the filter suppressed 199K of 333K certificate events.', 'projects/cloudflare/'],
    ['IntentBridge', 'intentbridge workflow rag agents merchant shopping shopper catalog backpack retrieval', 'Jenny co-built IntentBridge. Its agents find questions a listing can’t answer, check approved sources and draft changes for a merchant to approve. Try the backpack example below.', '#flow'],
    ['Agent evaluation', 'agent evaluate evaluation forget learning unlearning research skill skills baseline testing tested', 'Jenny’s team screened 20 tasks. Only three showed a clear difference with the skill. On two preliminary follow-ups, deleting the skill file and starting fresh brought performance back to baseline.', 'projects/agentic-unlearning/'],
    ['NUWA Robotics', 'nuwa robotics robots robot hotel taiwan', 'At NUWA, Jenny turned recurring hotel requests into three reusable robot workflows for partner demos and onboarding in Taiwan and the US.', '#nuwa'],
    ['Experience', 'career experience background jobs previous roadmap history employers', 'Jenny worked as a PM at NUWA Robotics, analyzed student programs at UT Austin and interned on cloud security at Cloudflare. She now researches how agents use learned skills.', '#experience'],
    ['About Jenny', 'apart strengths unique different special introduction hire', 'Jenny has worked on both sides of a product decision. At Cloudflare she decided which alerts to filter. At UT Austin she designs tests to see whether an agent actually needs a skill.', '#about'],
    ['Product roles', 'looking seeking roles role pm job opportunities interested', 'Jenny is looking for product management roles in AI or cloud security. She’s based in Austin and is pursuing an M.S. in Information Science at UT Austin.', '#contact'],
    ['Education', 'education university degree graduate graduation school location based study', 'Jenny is based in Austin, Texas. She’s pursuing an M.S. in Information Science at UT Austin, class of 2027.', '#top'],
    ['Contact', 'email contact linkedin reach', 'You can reach Jenny by email or LinkedIn.', '#contact'],
    ['AI projects', 'ai projects prototypes built build', 'Jenny co-built IntentBridge to check product claims and worked on a SNAP eligibility assistant. Her current research tests whether agents forget learned skills.', '#work'],
    ['Data analysis', 'analytics analyst data wellness', 'At Longhorn Wellness Center, Jenny analyzed more than 208,000 student touchpoints and used feedback to help set program priorities.', '#experience']
  ];
  async function retrieve(question) {
    const words = new Set(question.toLowerCase().match(/[a-z]+/g));
    let best, score = 0;
    for (const topic of topics) {
      const hits = topic[1].split(' ').filter(word => words.has(word)).length;
      if (hits > score) { best = topic; score = hits; }
    }
    if (best || !window.LanguageModel) return best;
    let session;
    try {
      if (await LanguageModel.availability() !== 'available') return;
      session = await LanguageModel.create();
      const choices = topics.map(([label,,answer], i) => i + ' ' + label + ' ' + answer);
      const result = await session.prompt('Return only the number of the passage that answers the question, or NONE if unsupported.\n' + choices.join('\n') + '\nQuestion: ' + question, {signal: AbortSignal.timeout(5000)});
      if (/^\d+$/.test(result.trim())) return topics[Number(result)];
    } catch { /* The browser may disable on-device AI. */ }
    finally { session?.destroy(); }
  }
  let request = 0;
  async function ask() {
    const id = ++request;
    const question = input.value.trim();
    output.textContent = question ? 'Searching Jenny’s portfolio…' : '';
    if (!question) return;
    const match = await retrieve(question);
    if (id !== request) return;
    const source = document.createElement('a');
    source.href = match?.[3] || '#contact';
    source.textContent = match ? 'Explore ' + match[0] + ' →' : 'Ask Jenny directly →';
    output.replaceChildren(match?.[2] || 'I couldn’t find an answer in Jenny’s portfolio.', source);
  }
  guide.querySelector('form').onsubmit = event => { event.preventDefault(); ask(); };
  guide.querySelectorAll('.prompts button').forEach(button => {
    button.onclick = () => { input.value = button.textContent; ask(); };
  });
  input.oninput = () => { request++; output.replaceChildren(); };
  guide.hidden = false;
})();
