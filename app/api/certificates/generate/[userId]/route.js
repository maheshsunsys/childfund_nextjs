import { NextResponse } from 'next/server';
import { User, Submission, Answer, Certificate } from '@/lib/models';
import certificateService from '@/lib/services/certificateService_replacement.js';
import { testConnection } from '@/lib/db';

export async function POST(request, { params }) {
    try {
        await testConnection();
        const { userId } = params;

        if (!userId) {
            return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
        }

        // Check if certificate already exists
        const existingCertificate = await Certificate.findOne({ where: { userId } });
        if (existingCertificate) {
            return NextResponse.json({
                success: true,
                message: 'Certificate already exists',
                certificate: existingCertificate
            });
        }

        // Fetch user
        const user = await User.findByPk(userId);
        if (!user) {
            return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
        }

        // Fetch submissions
        const submissions = await Submission.findAll({
            where: { userId },
            include: [{ model: Answer, as: 'answers' }],
            order: [['submittedAt', 'ASC']]
        });

        if (!submissions || submissions.length < 2) {
            return NextResponse.json({
                success: false,
                message: 'User needs to complete 2 attempts to get certificate',
                attemptsCompleted: submissions ? submissions.length : 0
            }, { status: 400 });
        }

        // Compute stats
        const submissionScores = submissions.map(s => {
            const ansCount = Array.isArray(s.answers) ? s.answers.length : 0;
            const score = Number(s.score) || 0;
            const percentage = ansCount > 0 ? (score / ansCount) * 100 : 0;

            return {
                score,
                totalQuestions: ansCount,
                percentage,
                completionTime: s.completionTime || null
            };
        });

        const totalScore = submissionScores.reduce((sum, s) => sum + s.score, 0);
        const totalQuestionsPerAttempt = submissionScores[0].totalQuestions || 0;
        const avgScore = totalScore / submissionScores.length;
        const avgPercentage = submissionScores.reduce((sum, s) => sum + s.percentage, 0) / submissionScores.length;

        // Generate certificate file
        const generatedCertData = await certificateService.generateCertificate(
            {
                name: user.name,
                phone: user.phone,
                school: user.school || 'N/A',
                language: user.language,
                state: user.state,
                district: user.district
            },
            {
                totalScore: Math.round(avgScore),
                maxScore: totalQuestionsPerAttempt,
                percentage: avgPercentage,
                attempts: submissionScores
            }
        );

        // Save certificate record
        const certificate = await Certificate.create({
            userId: user.id,
            certificateNumber: generatedCertData.certificateNumber,
            userName: user.name,
            phone: user.phone,
            school: user.school || 'N/A',
            language: user.language || 'N/A',
            totalScore: Math.round(avgScore),
            maxScore: totalQuestionsPerAttempt || 0,
            percentage: Number(avgPercentage.toFixed(2)) || 0,
            filePath: generatedCertData.filePath,
            issueDate: generatedCertData.issueDate || new Date()
        });

        return NextResponse.json({
            success: true,
            message: 'Certificate generated successfully',
            certificate
        }, { status: 201 });

    } catch (error) {
        console.error('Generate certificate error:', error);
        return NextResponse.json({
            success: false,
            message: error.message || 'Failed to generate certificate', // Send message for frontend to display
            error: 'Failed to generate certificate',
            details: error.message
        }, { status: 500 });
    }
}
