import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const PROMPT = 'Portrait of the person in image 0 as a basketball video game player card. Keep the exact same face, hair and skin tone. Chest-up, confident expression, looking straight at the viewer, plain black and orange basketball jersey without logos, dramatic rim lighting, dark arena background, realistic 3D sports game render, head centered in the upper half, no text, no frame.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data: admin } = await sb.rpc('is_admin');
  if (!admin) return json({ erro: 'Apenas o admin pode gerar cartas.' }, 403);
  const foto = (await req.formData()).get('foto');
  if (!(foto instanceof File)) return json({ erro: 'Envie uma foto.' }, 400);
  const form = new FormData();
  form.append('prompt', PROMPT);
  form.append('input_image_0', foto);
  form.append('width', '768');
  form.append('height', '1024');
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${Deno.env.get('CF_ACCOUNT_ID')}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`,
    { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('CF_API_TOKEN')}` }, body: form });
  const d = await r.json();
  if (!d.result?.image) return json({ erro: d.errors?.[0]?.message ?? 'A IA não respondeu. A cota do dia pode ter acabado.' }, 502);
  return json({ imagem: d.result.image });
});
