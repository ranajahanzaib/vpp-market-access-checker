export type Market = {
  id: string; name: string; short: string; region: string; docket: string;
  status: 'Operational' | 'Phased' | 'Upcoming' | 'Review required' | 'Proposed'; milestone: string; confidence: string;
  source: string; sourceLabel: string; sourceAsOf: string; note: string;
};

export const latestImplementationContext={
  asOf:'2026-06-18',
  sourceUrl:'https://ferc.gov/news-events/news/chairman-swetts-remarks-large-load-show-cause-orders-e-7-e-12-june-18-2026-open',
  sourceLabel:'FERC Chair remarks on RTO/ISO implementation',
  note:'FERC remarks said the Order 2222 compliance process could be considered complete in May 2026, while not all RTOs/ISOs had fully implemented their Commission-accepted rules.'
};

// Source-backed timeline summary from FERC's explainer; timeline is explicitly dated
// to the source's August 2024 snapshot and is not treated as registration guidance.
export const markets: Market[] = [
  {id:'caiso',name:'California ISO',short:'CAISO',region:'California',docket:'ER21-2455',status:'Operational',milestone:'Implemented · Nov 2024',confidence:'Historical FERC-reported implementation',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:'FERC explainer reports implementation complete as of November 2024. FERC stated in June 2026 that some regions had not fully implemented accepted rules; confirm current CAISO product and pathway status.'},
  {id:'isone',name:'ISO New England',short:'ISO-NE',region:'New England',docket:'ER22-983',status:'Review required',milestone:'Target date passed · Nov 1, 2026',confidence:'Historical target; current status unverified',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:'The FERC explainer gave November 1, 2026 for energy and ancillary services. That target has passed; confirm implementation and current tariff rules.'},
  {id:'nyiso',name:'New York ISO',short:'NYISO',region:'New York',docket:'ER21-2460',status:'Review required',milestone:'Target passed · end 2026',confidence:'Historical target; current status unverified',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:'The FERC explainer described full implementation as slated by end 2026. That target has passed; confirm current implementation and tariff rules.'},
  {id:'pjm',name:'PJM Interconnection',short:'PJM',region:'Mid-Atlantic',docket:'ER22-962',status:'Upcoming',milestone:'Energy + ancillary · Feb 1, 2028',confidence:'Historical FERC-reported schedule',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:'The summary gives a February 1, 2028 energy and ancillary target. Capacity milestones differ; verify current filings and registration dates.'},
  {id:'miso',name:'Midcontinent ISO',short:'MISO',region:'Central US',docket:'ER22-1640',status:'Phased',milestone:'Phase 1 Jun 2027 · Phase 2 Jun 2029',confidence:'Historical FERC-reported schedule',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:"The FERC explainer summarizes a two-phase schedule. A later FERC order discusses implementation paths and timing; current market status needs review."},
  {id:'spp',name:'Southwest Power Pool',short:'SPP',region:'Central / Southwest',docket:'ER22-1697',status:'Proposed',milestone:'Q2 2030 · proposed',confidence:'Historical proposal; current status unverified',source:'https://www.ferc.gov/ferc-order-no-2222-explainer-facilitating-participation-electricity-markets-distributed-energy',sourceLabel:'FERC Order 2222 explainer',sourceAsOf:'2024-08',note:'The FERC explainer reported a second-quarter 2030 proposal. No exact date is inferred; verify any later accepted or revised schedule.'}
];

export const products = ['Energy','Capacity','Regulation','Spinning reserve','Non-spinning reserve'];
