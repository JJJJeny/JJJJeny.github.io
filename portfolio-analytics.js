(() => {
  'use strict';

  const site = 'https://jjjjeny.github.io';
  if (window.location.origin !== site || navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack].some(value => value === '1' || value === 'yes')) return;

  const measurementId = 'G-WLY0MHHPEH';
  const blogPath = '/certificate-transparency-monitoring-ga';
  const titles = new Map([
    ['cloudflare', 'Cloudflare certificate monitoring'],
    ['nuwa', 'NUWA Robotics'],
    ['telepresence', 'Telepresence video calls'],
    ['devices', 'AI device research'],
    ['agent-evaluation', 'AI agent skill evaluation'],
    ['contract-review-agent', 'Contract Review Agent'],
    ['snap', 'SNAP screening'],
    ['wellness', 'Student wellness programs'],
    ['bus-plus', 'Bus Plus UX research'],
  ]);
  const standalone = new Map([
    ['/projects/cloudflare', 'cloudflare'],
    ['/projects/agentic-unlearning', 'agent-evaluation'],
    ['/projects/contract-review-agent', 'contract-review-agent'],
  ]);
  const pathsByProject = new Map([...standalone].map(([path, project]) => [project, path]));
  // Only coarse, reusable attribution labels; never forward arbitrary query values.
  const campaignValues = new Map([
    ['utm_source', new Set(['linkedin', 'resume', 'interview', 'interview_followup', 'email', 'github', 'application', 'recruiter',
      'chatgpt.com', 'chatgpt', 'chat.openai.com', 'perplexity.ai', 'perplexity', 'claude.ai', 'claude',
      'gemini.google.com', 'gemini', 'copilot.microsoft.com', 'copilot', 'grok.com', 'grok'])],
    ['utm_medium', new Set(['social', 'profile', 'pdf', 'email', 'referral', 'application', 'dm'])],
    ['utm_campaign', new Set(['portfolio', 'interview_followup', 'job_search'])],
  ]);

  function projectAt(url) {
    const path = url.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
    if (standalone.has(path)) return standalone.get(path);
    if (path !== '/' && path !== '/personal-map') return null;
    const section = url.hash.slice(1);
    const project = section === 'research-title' ? 'agent-evaluation' :
      /^(cloudflare|nuwa)-/.test(section) ? section.split('-')[0] : section;
    return titles.has(project) ? project : null;
  }

  function isAbout(url) {
    return /^\/about(?:\/index\.html|\/)?$/.test(url.pathname);
  }

  function reportUrl(project, url) {
    if (isAbout(url)) return site + '/about/';
    // A synthetic /portfolio-view/ path gives hash-only stories their own GA4 row.
    return project ? `${site}${pathsByProject.get(project) || `/portfolio-view/${project}`}/` : `${site}/`;
  }

  function incomingReferrer() {
    try {
      const url = new URL(document.referrer);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
      return url.origin === site ? reportUrl(projectAt(url), url) : `${url.origin}/`;
    } catch {
      return '';
    }
  }

  const queue = window.dataLayer = window.dataLayer || [];
  function tag() { queue.push(arguments); }

  let currentProject;
  let currentPage;
  function recordPage() {
    const url = new URL(window.location.href);
    // Legacy About links redirect to a separate document.
    if (/^\/(?:personal-map\/)?(?:index\.html)?$/.test(url.pathname) &&
        ['#about', '#about-title', '#contact'].includes(url.hash)) return;
    const project = projectAt(url);
    if (currentPage && project === currentProject) return;

    const page = new URL(reportUrl(project, url));
    if (!currentPage) {
      for (const [key, allowed] of campaignValues) {
        const value = url.searchParams.get(key)?.toLowerCase();
        if (allowed.has(value)) page.searchParams.set(key, value);
      }
    }
    const pageContext = {
      page_title: isAbout(url) ? 'About Jenny Yang' : project ? `${titles.get(project)} | Jenny Yang` : 'Jenny Yang | Portfolio',
      page_location: page.href,
      page_referrer: currentPage ? reportUrl(currentProject, url) : incomingReferrer(),
    };
    const config = {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...pageContext,
    };
    if (currentPage) config.update = true;
    tag('config', measurementId, config);
    tag('event', 'page_view', { send_to: measurementId, ...pageContext });
    currentProject = project;
    currentPage = pageContext;
  }

  function recordClick(event) {
    if (!currentPage || !event.isTrusted || event.defaultPrevented ||
        (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.matches('.skip')) return;
    let destination;
    try { destination = new URL(link.href); } catch { return; }
    const base = { send_to: measurementId, page_location: currentPage.page_location };
    if (destination.origin === 'https://blog.cloudflare.com' && destination.pathname.replace(/\/$/, '') === blogPath) {
      const name = link.matches('.home-launch') ? 'cloudflare_blog_home_click' : 'cloudflare_blog_case_click';
      tag('event', name, base);
    } else if (destination.origin === site) {
      const project = projectAt(destination);
      if (project && project !== currentProject) {
        tag('event', 'portfolio_project_click', { ...base, project_id: project });
      }
    }
  }

  tag('js', new Date());
  recordPage();
  window.addEventListener('hashchange', recordPage);
  document.addEventListener('click', recordClick);
  document.addEventListener('auxclick', recordClick);

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(script);
})();
