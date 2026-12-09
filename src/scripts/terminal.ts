// The home page terminal: a small command interpreter over the site's own data.
// Output is always inserted as text (textContent), never as HTML, so nothing a
// visitor types can become markup.

interface TermData {
  projects: { name: string; status: string; lastRun: string; evidence: string }[];
  notes: { slug: string; title: string; date: string; tags: string[]; summary: string }[];
  build: { sha: string; run: string | null; date: string };
}

type Kind = 'out' | 'accent' | 'dim';
type Line = [Kind, string] | ['link', string, string];

const body = document.querySelector<HTMLElement>('[data-term-body]');
const form = document.querySelector<HTMLFormElement>('[data-term-form]');
const input = document.querySelector<HTMLInputElement>('[data-term-input]');
const raw = document.getElementById('term-data')?.textContent;

if (body && form && input && raw) {
  const data = JSON.parse(raw) as TermData;
  const history: string[] = [];
  let historyPos = -1;

  const pad = (text: string, width: number) => text.padEnd(width);

  const commands: Record<string, (args: string[]) => Line[]> = {
    help: () => [
      ['accent', 'commands'],
      ['out', '  whoami                 who runs this site'],
      ['out', '  neofetch               this site, as a system'],
      ['out', '  certs                  certifications'],
      ['out', '  ls [projects|notes]    list what is here'],
      ['out', '  kubectl get projects   the portfolio as a status table'],
      ['out', '  cat notes/<file>       read a NoteToSelf entry'],
      ['out', '  cd projects | notes    open a page'],
      ['out', '  status | contact | clear | history'],
      ['dim', 'Tab completes, the arrow keys walk the history.'],
    ],
    whoami: () => [
      ['accent', 'Vlad-Radu Anca, Senior DevOps Engineer'],
      ['out', 'Cluj-Napoca, Romania. Remote across the EU.'],
      ['out', '11 years in IT infrastructure, the last 5 on AWS and Kubernetes'],
      ['out', 'for healthcare, banking and telecommunications.'],
      ['out', 'I build platforms that deploy themselves, test themselves'],
      ['out', 'and clean up after themselves.'],
    ],
    certs: () => [
      ['out', 'AWS Certified DevOps Engineer - Professional'],
      ['out', 'AWS Certified Security - Specialty'],
      ['out', 'Certified Kubernetes Administrator (CKA)'],
      ['out', 'Certified Kubernetes Application Developer (CKAD)'],
    ],
    ls: (args) => {
      if (args[0] === 'projects') return [['out', data.projects.map((p) => `${p.name}/`).join('  ')]];
      if (args[0] === 'notes') return [['out', data.notes.map((n) => `${n.slug}.md`).join('\n')]];
      return [['out', 'projects/  notes/  contact']];
    },
    kubectl: (args) => {
      if (args.join(' ') !== 'get projects') {
        return [['dim', 'only "kubectl get projects" is installed here']];
      }
      const rows = data.projects.map(
        (p) => `${pad(p.name, 25)}${pad(p.status, 12)}${pad(p.lastRun, 13)}${p.evidence}`,
      );
      return [
        ['accent', `${pad('NAME', 25)}${pad('STATUS', 12)}${pad('LAST RUN', 13)}EVIDENCE`],
        ['out', rows.join('\n')],
      ];
    },
    cat: (args) => {
      const slug = (args[0] ?? '').replace(/^notes\//, '').replace(/\.md$/, '');
      const note = data.notes.find((n) => n.slug === slug);
      if (!note) return [['dim', `cat: ${args[0] ?? ''}: no such note. try: ls notes`]];
      return [
        ['accent', `# ${note.title}`],
        ['dim', `${note.date}  ${note.tags.map((t) => `#${t}`).join(' ')}`],
        ['out', note.summary],
        ['link', 'read the full note', `/notes/${note.slug}/`],
      ];
    },
    cd: (args) => {
      const target = { projects: '/projects/', notes: '/notes/', '~': '/', '/': '/' }[args[0] ?? '~'];
      if (!target) return [['dim', `cd: ${args[0]}: no such page. try: cd projects`]];
      window.location.assign(target);
      return [['dim', `opening ${target}`]];
    },
    neofetch: () => {
      const edge = document.querySelector('[data-edge]')?.textContent ?? 'CloudFront';
      const logo = [' __   __ ____  ', ' \\ \\ / /|  _ \\ ', '  \\ V / | |_) |', '   \\_/  |_| \\_\\', '               '];
      const info = [
        'guest@vladradu.dev',
        '------------------',
        'OS: vladradu.dev, static on S3 + CloudFront',
        `Host: ${edge}`,
        `Kernel: Astro, built from ${data.build.sha} on ${data.build.date}`,
        `Packages: ${data.projects.length} projects, ${data.notes.length} notes`,
        'Shell: bash, but only the useful parts',
        'Theme: IBM Plex, amber on console',
        'Account: its own AWS account, from aws-landing-zone',
      ];
      const lines = info.map((text, i) => `${logo[i] ?? logo[logo.length - 1]}   ${text}`);
      return [
        ['accent', lines.slice(0, 2).join('\n')],
        ['out', lines.slice(2).join('\n')],
      ];
    },
    status: () => [
      ['out', 'site      static on S3 + CloudFront, in its own AWS account'],
      ['out', `build     commit ${data.build.sha}${data.build.run ? `, GitHub Actions run #${data.build.run} via OIDC` : ', laptop build'}`],
      ['out', `edge      ${document.querySelector('[data-edge]')?.textContent ?? 'CloudFront'}`],
    ],
    contact: () => [
      ['out', 'linkedin.com/in/vlad-radu-a-8366ab180'],
      ['out', 'github.com/vlad-radu-anca'],
      ['dim', 'a contact form (API Gateway + Lambda + SES) is on its way'],
    ],
    history: () => [['out', history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') || '(empty)']],
    sudo: () => [['accent', 'nice try. this attempt has been written to the audit log.']],
  };

  const names = [
    ...Object.keys(commands),
    'clear',
    'ls projects',
    'ls notes',
    'kubectl get projects',
    'cd projects',
    'cd notes',
    ...data.notes.map((n) => `cat notes/${n.slug}.md`),
  ];

  const print = (lines: Line[]) => {
    for (const line of lines) {
      const p = document.createElement('p');
      if (line[0] === 'link') {
        p.className = 'line';
        const a = document.createElement('a');
        a.href = line[2];
        a.textContent = line[1];
        p.append(a);
      } else {
        p.className = `line line--${line[0]}`;
        p.textContent = line[1];
      }
      form.before(p);
    }
  };

  const echo = (cmd: string) => {
    const p = document.createElement('p');
    p.className = 'line line--cmd';
    const user = document.createElement('span');
    user.className = 'teal';
    user.textContent = 'guest@vladradu.dev';
    const dollar = document.createElement('span');
    dollar.className = 'dim';
    dollar.textContent = ':~$ ';
    p.append(user, dollar, document.createTextNode(cmd));
    form.before(p);
  };

  const run = (rawCmd: string) => {
    const cmd = rawCmd.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    history.push(cmd);
    historyPos = -1;
    if (cmd === 'clear') {
      body.querySelectorAll('.line').forEach((el) => el.remove());
      return;
    }
    echo(cmd);
    const [name, ...args] = cmd.split(' ');
    const handler = commands[name];
    print(handler ? handler(args) : [['dim', `command not found: ${name}. try: help`]]);
    body.scrollTop = body.scrollHeight;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyPos = historyPos < 0 ? history.length - 1 : Math.max(0, historyPos - 1);
      input.value = history[historyPos];
    } else if (event.key === 'ArrowDown' && historyPos >= 0) {
      event.preventDefault();
      historyPos += 1;
      input.value = historyPos >= history.length ? '' : history[historyPos];
      if (historyPos >= history.length) historyPos = -1;
    } else if (event.key === 'Tab' && input.value) {
      // Only completes; with nothing to complete, Tab keeps moving focus, so
      // keyboard users are never trapped in the terminal.
      const matches = names.filter((n) => n.startsWith(input.value));
      if (matches.length === 1) {
        event.preventDefault();
        input.value = matches[0];
      }
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach((button) => {
    button.addEventListener('click', () => {
      run(button.dataset.cmd ?? '');
      input.focus({ preventScroll: true });
    });
  });
}
