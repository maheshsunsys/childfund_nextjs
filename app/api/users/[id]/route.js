import { NextResponse } from 'next/server';
import { User, Submission, Answer } from '@/lib/models';
import { testConnection } from '@/lib/db';

// GET /api/users/:id - Get user by ID with all submissions
export async function GET(request, { params }) {
    try {
        await testConnection();

        const { id } = params;

        const user = await User.findByPk(id, {
            include: [{
                model: Submission,
                as: 'submissions',
                include: [{
                    model: Answer,
                    as: 'answers'
                }]
            }]
        });

        if (!user) {
            return NextResponse.json(
                { message: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            ...user.toJSON(),
            submissionCount: user.submissions?.length || 0
        });
    } catch (err) {
        console.error('Error fetching user:', err);
        return NextResponse.json(
            { message: 'Error fetching user', error: err.message },
            { status: 500 }
        );
    }
}
