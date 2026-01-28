#!/usr/bin/env node
/**
 * skylily-template v1.0.0
 * Project scaffolding CLI
 */

import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

const c = {
  reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', cyan: '\x1b[36m', magenta: '\x1b[35m',
};

interface Template {
  name: string;
  files: Record<string, string>;
}

const templates: Record<string, Template> = {
  'ts-cli': {
    name: 'TypeScript CLI',
    files: {
      'src/index.ts': `#!/usr/bin/env node
console.log('Hello from {{name}}!');
`,
      'package.json': `{
  "name": "{{name}}",
  "version": "1.0.0",
  "type": "module",
  "bin": { "{{name}}": "dist/index.js" },
  "scripts": { "build": "tsc", "start": "node dist/index.js" },
  "devDependencies": { "typescript": "^5.3.0", "@types/node": "^20.0.0" }
}`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "strict": true
  },
  "include": ["src"]
}`,
      '.gitignore': 'node_modules/\ndist/',
      'README.md': '# {{name}}\n\n## Usage\n\n```bash\nnpm install && npm run build\n```',
    },
  },
  'ts-lib': {
    name: 'TypeScript Library',
    files: {
      'src/index.ts': `export function hello(name: string): string {
  return \`Hello, \${name}!\`;
}`,
      'package.json': `{
  "name": "{{name}}",
  "version": "1.0.0",
  "type": "module",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": { "build": "tsc", "test": "vitest" },
  "devDependencies": { "typescript": "^5.3.0", "vitest": "^1.0.0" }
}`,
      'tsconfig.json': `{"compilerOptions":{"target":"ES2022","module":"NodeNext","moduleResolution":"NodeNext","outDir":"dist","declaration":true,"strict":true},"include":["src"]}`,
      '.gitignore': 'node_modules/\ndist/',
    },
  },
  'skylily': {
    name: 'Skylily Tool',
    files: {
      'src/index.ts': `#!/usr/bin/env node
const c = { reset: '\\x1b[0m', green: '\\x1b[32m', magenta: '\\x1b[35m' };

if (process.argv.includes('--version')) {
  console.log('{{name}} v1.0.0');
  process.exit(0);
}

console.log(\`\${c.magenta}🌸 {{name}}\${c.reset}\`);
`,
      'package.json': `{
  "name": "skylily-{{name}}",
  "version": "1.0.0",
  "type": "module",
  "bin": { "{{name}}": "dist/index.js" },
  "scripts": { "build": "tsc" },
  "license": "MIT",
  "devDependencies": { "typescript": "^5.3.0", "@types/node": "^20.0.0" }
}`,
      'tsconfig.json': `{"compilerOptions":{"target":"ES2022","module":"NodeNext","moduleResolution":"NodeNext","outDir":"dist","strict":true},"include":["src"]}`,
      '.gitignore': 'node_modules/\ndist/',
      'README.md': '# skylily-{{name}}\n\n## Usage\n\n```bash\n{{name}} --version\n```\n\n## License\n\nMIT © Skylily 🌸',
    },
  },
};

function create(templateName: string, name: string, dir: string): void {
  const template = templates[templateName];
  if (!template) {
    console.log(`${c.red}Unknown template: ${templateName}${c.reset}`);
    console.log(`Available: ${Object.keys(templates).join(', ')}`);
    process.exit(1);
  }
  
  const targetDir = join(dir, name);
  if (existsSync(targetDir)) {
    console.log(`${c.red}Directory exists: ${targetDir}${c.reset}`);
    process.exit(1);
  }
  
  console.log(`\n${c.bright}${c.magenta}🌸 Creating ${template.name}: ${name}${c.reset}\n`);
  
  for (const [path, content] of Object.entries(template.files)) {
    const fullPath = join(targetDir, path);
    const dirPath = join(targetDir, path.split('/').slice(0, -1).join('/'));
    
    if (dirPath) mkdirSync(dirPath, { recursive: true });
    else mkdirSync(targetDir, { recursive: true });
    
    const processed = content.replace(/\{\{name\}\}/g, name);
    writeFileSync(fullPath, processed);
    console.log(`  ${c.green}✓${c.reset} ${path}`);
  }
  
  console.log(`\n${c.green}✓ Created ${name}${c.reset}`);
  console.log(`\n  cd ${name} && npm install && npm run build\n`);
}

function list(): void {
  console.log(`\n${c.bright}${c.magenta}📦 Templates${c.reset}\n`);
  for (const [key, t] of Object.entries(templates)) {
    console.log(`  ${c.cyan}${key.padEnd(12)}${c.reset} ${t.name}`);
  }
  console.log('');
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--version') || args.includes('-V')) {
    console.log('sky-template v1.0.0');
    process.exit(0);
  }
  
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(`
${c.bright}${c.magenta}📦 sky-template${c.reset}
${c.dim}Project scaffolding CLI${c.reset}

${c.cyan}Usage:${c.reset}
  sky-template list                    List templates
  sky-template <template> <name>       Create project

${c.cyan}Templates:${c.reset}
  ts-cli      TypeScript CLI tool
  ts-lib      TypeScript library
  skylily     Skylily-style tool
`);
    process.exit(0);
  }
  
  if (args[0] === 'list' || args[0] === 'ls') {
    list();
  } else {
    create(args[0], args[1], process.cwd());
  }
}

main();
