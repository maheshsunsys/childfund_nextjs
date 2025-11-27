import { NextResponse } from 'next/server';
import { User, Submission, Answer, Certificate } from '@/lib/models';
import { sequelize, testConnection } from '@/lib/db';

// Ensure database connection
async function ensureConnection() {
    try {
        await testConnection();
    } catch (error) {
        console.error('Database connection error:', error);
        throw error;
    }
}

// POST /api/users - Create new user submission or add to existing user
export async function POST(request) {
    try {
        await ensureConnection();

        const body = await request.json();
        console.log('Received data:', body);

        const { name, phone, school, class: className, language, state, district, answers, completionTime } = body;

        // Validation
        if (!name || !phone || !language) {
            return NextResponse.json(
                {
                    message: 'Name, phone and language are required',
                    received: { name, phone, language }
                },
                { status: 400 }
            );
        }

        // Generate a unique session ID for this submission
        const sessionId = new Date().getTime().toString();

        // Try to find existing user by phone number
        let existingUser = await User.findOne({
            where: { phone: phone },
            include: [{
                model: Submission,
                as: 'submissions',
                include: [{
                    model: Answer,
                    as: 'answers'
                }]
            }]
        });

        if (existingUser) {
            // User exists - add new submission
            console.log('Existing user found, adding new submission');

            // Create new submission
            const newSubmission = await Submission.create({
                userId: existingUser.id,
                submittedAt: new Date(),
                completionTime: completionTime || null,
                sessionId: sessionId,
                score: 0
            });

            // Create answers for this submission
            if (answers && answers.length > 0) {
                await Answer.bulkCreate(
                    answers.map(ans => ({
                        submissionId: newSubmission.id,
                        questionId: ans.questionId,
                        question: ans.question,
                        answer: ans.answer
                    }))
                );
            }

            // Update user fields
            await existingUser.update({
                name: name,
                school: school,
                class: className,
                language: language,
                state: state,
                district: district,
                totalAttempts: existingUser.totalAttempts + 1,
                lastSubmission: new Date()
            });

            // Reload user with all submissions
            const updatedUser = await User.findByPk(existingUser.id, {
                include: [{
                    model: Submission,
                    as: 'submissions',
                    include: [{
                        model: Answer,
                        as: 'answers'
                    }]
                }]
            });

            console.log('Added new submission to existing user:', updatedUser.id);

            return NextResponse.json({
                message: `New submission added successfully! This is attempt #${updatedUser.totalAttempts}`,
                id: updatedUser.id,
                attemptNumber: updatedUser.totalAttempts,
                sessionId: sessionId,
                isNewUser: false,
                user: updatedUser
            }, { status: 201 });

        } else {
            // New user - create fresh entry
            console.log('New user, creating fresh entry');

            // Create user
            const newUser = await User.create({
                name,
                phone,
                school,
                class: className,
                language,
                state,
                district,
                totalAttempts: 1,
                lastSubmission: new Date()
            });

            // Create first submission
            const newSubmission = await Submission.create({
                userId: newUser.id,
                submittedAt: new Date(),
                completionTime: completionTime || null,
                sessionId: sessionId,
                score: 0
            });

            // Create answers for this submission
            if (answers && answers.length > 0) {
                await Answer.bulkCreate(
                    answers.map(ans => ({
                        submissionId: newSubmission.id,
                        questionId: ans.questionId,
                        question: ans.question,
                        answer: ans.answer
                    }))
                );
            }

            // Reload user with submissions
            const savedUser = await User.findByPk(newUser.id, {
                include: [{
                    model: Submission,
                    as: 'submissions',
                    include: [{
                        model: Answer,
                        as: 'answers'
                    }]
                }]
            });

            console.log('New user created successfully:', savedUser.id);

            return NextResponse.json({
                message: 'Welcome! Your first submission saved successfully',
                id: savedUser.id,
                attemptNumber: 1,
                sessionId: sessionId,
                isNewUser: true,
                user: savedUser
            }, { status: 201 });
        }

    } catch (err) {
        console.error('Error saving user - Full error:', err);
        console.error('Error name:', err.name);
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);

        // Check if it's a database column error
        if (err.message && err.message.includes('attempt2Enabled')) {
            return NextResponse.json({
                message: 'Database schema needs to be updated. Please restart the server.',
                error: err.message,
                hint: 'The attempt2Enabled column may not exist in the database yet.'
            }, { status: 500 });
        }

        return NextResponse.json({
            message: 'Server error while saving user data',
            error: err.message,
            details: err.toString()
        }, { status: 500 });
    }
}

// GET /api/users - Get all users with their submissions
export async function GET(request) {
    try {
        await ensureConnection();

        const users = await User.findAll({
            include: [{
                model: Submission,
                as: 'submissions',
                include: [{
                    model: Answer,
                    as: 'answers'
                }]
            }, {
                model: Certificate,
                as: 'certificate'
            }],
            order: [['updatedAt', 'DESC']]
        });

        // Transform data to show submission details
        const usersWithStats = users.map(user => ({
            ...user.toJSON(),
            submissionCount: user.submissions?.length || 0,
            latestSubmission: user.submissions?.length > 0
                ? user.submissions[user.submissions.length - 1].submittedAt
                : user.createdAt
        }));

        return NextResponse.json(usersWithStats);
    } catch (err) {
        console.error('Error fetching users:', err);
        return NextResponse.json(
            { message: 'Error fetching users', error: err.message },
            { status: 500 }
        );
    }
}
