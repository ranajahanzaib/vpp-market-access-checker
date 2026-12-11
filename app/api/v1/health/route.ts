import {NextResponse} from 'next/server';
export function GET(){return NextResponse.json({status:'ok',service:'gridaccess',regulatoryStatus:'timeline summaries only',ruleBundleVersion:'federal-s2108-1.0.0'},{headers:{'Cache-Control':'no-store'}})}
