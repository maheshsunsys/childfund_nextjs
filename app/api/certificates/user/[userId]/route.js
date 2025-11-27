import { NextResponse } from 'next/server';
import { Certificate } from '@/lib/models';
import { testConnection } from '@/lib/db';

export async function GET(request, { params }) {
    try {
        await testConnection();
        const { userId } = params;

        const certificate = await Certificate.findOne({ where: { userId } });

        if (!certificate) {
            return NextResponse.json({
                success: false,
                message: 'Certificate not found. Complete 2 attempts to receive your certificate.'
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            certificate
        });

    } catch (error) {
        console.error('Get certificate error:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to fetch certificate'
        }, { status: 500 });
    }
}
