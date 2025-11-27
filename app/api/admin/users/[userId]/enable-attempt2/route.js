import { NextResponse } from 'next/server';
import { User } from '@/lib/models';
import { testConnection } from '@/lib/db';

// PATCH /api/admin/users/[userId]/enable-attempt2 - Enable/disable attempt 2 for a user
export async function PATCH(request, { params }) {
    try {
        await testConnection();

        const { userId } = params;
        const body = await request.json();
        const { enabled } = body;

        if (typeof enabled !== 'boolean') {
            return NextResponse.json(
                { message: 'enabled field must be a boolean' },
                { status: 400 }
            );
        }

        const user = await User.findByPk(userId);

        if (!user) {
            return NextResponse.json(
                { message: 'User not found' },
                { status: 404 }
            );
        }

        // Update attempt2Enabled field
        await user.update({ attempt2Enabled: enabled });

        return NextResponse.json({
            success: true,
            message: `Attempt 2 ${enabled ? 'enabled' : 'disabled'} for user ${user.name}`,
            user: {
                id: user.id,
                name: user.name,
                phone: user.phone,
                totalAttempts: user.totalAttempts,
                attempt2Enabled: user.attempt2Enabled
            }
        });
    } catch (err) {
        console.error('Error updating attempt2Enabled:', err);
        return NextResponse.json(
            { message: 'Error updating user', error: err.message },
            { status: 500 }
        );
    }
}
