/**
 * Supabase 설정을 환경 변수에서 읽어 supabase-config.js 생성
 * - 로컬: .env 파일 (dotenv)
 * - CI/Vercel: process.env (빌드 시 주입)
 */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// .env 파일 로드 (존재 시)
const envPath = join(rootDir, '.env');
if (existsSync(envPath)) {
  const envContent = readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const match = line.match(/^\s*VITE_SUPABASE_(URL|ANON_KEY)\s*=\s*(.+)$/);
    if (match) {
      const key = `VITE_SUPABASE_${match[1]}`;
      const value = match[2].trim().replace(/^["']|["']$/g, '');
      process.env[key] = process.env[key] || value;
    }
  });
}

const url = process.env.VITE_SUPABASE_URL || '';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const output = `/**
 * 자동 생성된 Supabase 설정 (빌드 시 scripts/generate-supabase-config.js)
 * 수정하지 마세요.
 */
export const VITE_SUPABASE_URL = ${JSON.stringify(url)};
export const VITE_SUPABASE_ANON_KEY = ${JSON.stringify(anonKey)};
`;

const outPath = join(rootDir, 'src', 'supabase', 'supabase-config.js');
writeFileSync(outPath, output, 'utf-8');
console.log('[generate-supabase-config] Created:', outPath);
