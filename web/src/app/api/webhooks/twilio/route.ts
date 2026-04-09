import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  // Twilio sends data as x-www-form-urlencoded
  const data = await req.formData();
  
  const from = data.get('From') as string;
  const to = data.get('To') as string;
  const body = data.get('Body') as string;
  const callStatus = data.get('DialCallStatus') as string | undefined;

  console.log(`[Twilio Webhook] Received event from: ${from}`);

  // Flow A: Missed Call Logic
  if (callStatus === 'no-answer' || callStatus === 'canceled' || callStatus === 'busy') {
    console.log(`[Twilio Webhook] Registering missed call from ${from}`);
    // TODO: Trigger Waterfall Message (Try WhatsApp Template, Fallback to SMS)
    return NextResponse.json({ message: 'Missed call logged' }, { status: 200 });
  }

  // Flow B: Inbound Text/WhatsApp Logic
  if (body) {
    console.log(`[Twilio Webhook] Incoming message: ${body}`);
    // TODO: Database - Save inbound message
    // TODO: Check if conversation status == 'bot_active' or 'human_active'
    // TODO: Trigger AI Response if 'bot_active'
    return NextResponse.json({ message: 'Message logged' }, { status: 200 });
  }

  return NextResponse.json({ message: 'Event acknowledged' }, { status: 200 });
}
