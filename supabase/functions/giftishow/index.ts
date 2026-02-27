/**
 * Supabase Edge Function: giftishow
 * 기프티쇼 비즈 API 프록시 서버
 *
 * ── 환경변수 설정 (Supabase Dashboard → Edge Functions → Secrets) ──
 * GIFTSHOW_AUTH_KEY  : 기프티쇼 비즈 인증 키
 * ALLOWED_ORIGIN     : 앱에서 호출하는 도메인 (필요시)
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const GIFTSHOW_BASE = 'https://bizapi.giftishow.com';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ── 기프티쇼 API 토큰 발급 ──────────────────────────────────
async function getToken(authKey: string): Promise<string> {
  const res = await fetch(`${GIFTSHOW_BASE}/bizApi/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ authKey }),
  });
  const data = await res.json();
  if (data.code !== '0000') {
    throw new Error(`토큰 발급 실패: ${data.message}`);
  }
  return data.result.token as string;
}

// ── 기프티콘 발송 ──────────────────────────────────────────
async function sendGift(params: {
  token: string;
  goodsCode: string;
  recvHpCtn: string;
  orderNo: string;
}): Promise<{ success: boolean; message: string; orderNo?: string }> {
  const res = await fetch(`${GIFTSHOW_BASE}/bizApi/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();

  if (data.code === '0000') {
    return { success: true, message: '발송 완료', orderNo: data.result?.orderNo };
  }
  throw new Error(data.message ?? '발송 실패');
}

// ── Edge Function 핸들러 ────────────────────────────────────
serve(async (req) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authKey = Deno.env.get('GIFTSHOW_AUTH_KEY');
    if (!authKey) {
      return new Response(
        JSON.stringify({ success: false, message: 'API 키가 설정되지 않았습니다.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body = await req.json();
    const { goodsCode, phoneNumber, orderId, userId } = body;

    if (!goodsCode || !phoneNumber || !orderId) {
      return new Response(
        JSON.stringify({ success: false, message: '필수 파라미터가 누락되었습니다.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // 전화번호 포맷 정규화 (010-1234-5678 → 01012345678)
    const normalizedPhone = phoneNumber.replace(/[^0-9]/g, '');
    if (!/^010\d{8}$/.test(normalizedPhone)) {
      return new Response(
        JSON.stringify({ success: false, message: '올바른 휴대폰 번호를 입력해주세요.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // 토큰 발급 → 기프티콘 발송
    const token = await getToken(authKey);
    const result = await sendGift({
      token,
      goodsCode,
      recvHpCtn: normalizedPhone,
      orderNo: orderId,
    });

    return new Response(
      JSON.stringify({ success: true, message: '기프티콘이 발송되었습니다!', ...result }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );

  } catch (err: any) {
    console.error('[giftishow error]', err);
    return new Response(
      JSON.stringify({ success: false, message: err.message ?? '서버 오류가 발생했습니다.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
