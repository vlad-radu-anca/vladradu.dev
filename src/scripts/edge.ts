// Which CloudFront edge served this page. CloudFront names it in the
// x-amz-cf-pop response header (FRA56-P1 is Frankfurt); a same-origin HEAD
// request can read it. A local build has no such header and keeps "CloudFront".

const EDGE_CITIES: Record<string, string> = {
  AMS: 'Amsterdam',
  ARN: 'Stockholm',
  ATL: 'Atlanta',
  BUD: 'Budapest',
  CDG: 'Paris',
  DUB: 'Dublin',
  DUS: 'Düsseldorf',
  FRA: 'Frankfurt',
  HAM: 'Hamburg',
  IAD: 'Washington',
  LHR: 'London',
  MAD: 'Madrid',
  MAN: 'Manchester',
  MRS: 'Marseille',
  MUC: 'Munich',
  MXP: 'Milan',
  OTP: 'Bucharest',
  PRG: 'Prague',
  SEA: 'Seattle',
  SFO: 'San Francisco',
  SOF: 'Sofia',
  VIE: 'Vienna',
  WAW: 'Warsaw',
  ZRH: 'Zurich',
};

async function showEdge(): Promise<void> {
  const target = document.querySelector<HTMLElement>('[data-edge]');
  if (!target) return;
  try {
    const response = await fetch(window.location.href, { method: 'HEAD', cache: 'no-store' });
    const pop = response.headers.get('x-amz-cf-pop');
    if (!pop) return;
    const city = EDGE_CITIES[pop.slice(0, 3)];
    target.textContent = `CloudFront ${pop}${city ? ` (${city})` : ''}`;
  } catch {
    // Offline or blocked: the footer keeps its default text.
  }
}

void showEdge();
