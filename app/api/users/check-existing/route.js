import { NextResponse } from 'next/server';
import { User, Submission } from '@/lib/models';
import { testConnection } from '@/lib/db';

// POST /api/users/check-existing - Check if user exists by phone
export async function POST(request) {
    try {
        await testConnection();

        const body = await request.json();
        const { phone } = body;

        if (!phone) {
            return NextResponse.json(
                { message: 'Phone number is required' },
                { status: 400 }
            );
        }

        const existingUser = await User.findOne({
            where: { phone },
            include: [{
                model: Submission,
                as: 'submissions'
            }]
        });

        if (existingUser) {
            return NextResponse.json({
                exists: true,
                user: {
                    id: existingUser.id,
                    name: existingUser.name,
                    phone: existingUser.phone,
                    school: existingUser.school,
                    class: existingUser.class,
                    language: existingUser.language,
                    totalAttempts: existingUser.totalAttempts || existingUser.submissions?.length || 0,
                    attempt2Enabled: existingUser.attempt2Enabled || false,
                    lastSubmission: existingUser.lastSubmission || existingUser.updatedAt
                },
                message: `Welcome back ${existingUser.name}! You have taken ${existingUser.totalAttempts || 0} attempts.`
            });
        } else {
            return NextResponse.json({
                exists: false,
                message: 'New user - ready for first attempt!'
            });
        }
    } catch (err) {
        console.error('Error checking existing user:', err);
        return NextResponse.json(
            { message: 'Error checking user', error: err.message },
            { status: 500 }
        );
    }
}
