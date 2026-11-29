import { NextResponse } from 'next/server';

export function GET(request) {
  return NextResponse.redirect(new URL('/las-vegas/index.html', request.url), 307);
}
