/**
 * 기프티쇼 비즈 API 클라이언트 (Supabase Edge Function 경유)
 *
 * ── 설정 방법 ────────────────────────────────────────────────
 * 1. Supabase 대시보드(https://supabase.com/dashboard)에서 프로젝트 선택
 * 2. Settings → API에서 Project URL 및 anon public key 복사
 * 3. 아래 두 상수를 실제 값으로 교체하세요.
 */
const SUPABASE_FUNCTION_URL =
  'https://lxlopqcjhrcrytqdluuv.supabase.co/functions/v1/giftishow';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bG9wcWNqaHJjcnl0cWRsdXV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNzE5MDgsImV4cCI6MjA4NzY0NzkwOH0._JlwiuCGt0dCxKzB8UPNBVIsuq1WQqpDPpw36L8n394';

export interface SendGiftParams {
  goodsCode: string;
  phoneNumber: string;
  orderId: string;
}

export interface SendGiftResult {
  success: boolean;
  message: string;
  orderNo?: string;
}

export async function sendGiftCard(params: SendGiftParams): Promise<SendGiftResult> {
  const res = await fetch(SUPABASE_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'apikey': SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `서버 오류 (${res.status})`);
  }

  return res.json() as Promise<SendGiftResult>;
}
