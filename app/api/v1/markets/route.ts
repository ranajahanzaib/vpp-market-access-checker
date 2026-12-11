import {NextResponse} from 'next/server';
import {latestImplementationContext,markets} from '@/lib/regulatory';
export function GET(){return NextResponse.json({data:markets,scheduleSnapshotAsOf:'2024-08',latestImplementationContext,evidenceStatus:'TIMELINE_SUMMARY_ONLY'},{headers:{'Cache-Control':'public, max-age=300, stale-while-revalidate=3600'}})}
