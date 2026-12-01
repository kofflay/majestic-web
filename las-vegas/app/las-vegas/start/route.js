import { NextResponse } from 'next/server';

export function GET(request) {
  return NextResponse.redirect(new URL('/las-vegas/', request.url), 307);
}
