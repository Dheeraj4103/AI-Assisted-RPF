import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { RFP, Quotation, Vendor, EvaluationWeights, EvaluationResult, EvaluationFeedback, PromptTuningLog } from './models';

dotenv.config();

async function seedDatabase() {
    try {
        // Connect to MongoDB
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/rfp-system';
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Promise.all([
            RFP.deleteMany({}),
            Quotation.deleteMany({}),
            Vendor.deleteMany({}),
            EvaluationWeights.deleteMany({}),
            EvaluationResult.deleteMany({}),
            EvaluationFeedback.deleteMany({}),
            PromptTuningLog.deleteMany({})
        ]);
        console.log('🧹 Cleared existing data');

        // Create an organization id to associate seeded data
        const orgId = new mongoose.Types.ObjectId();

        // Create Vendors (match Vendor schema fields)
        const vendors = await Vendor.insertMany([
            {
                organizationId: orgId,
                name: 'TechSolutions Inc',
                email: 'sales@techsolutions.com',
                contactPerson: 'A. Manager',
                phone: '+1-555-0100',
                historicalRating: 4.8,
                certifications: ['ISO 9001', 'ISO 27001', 'SOC 2 Type II'],
                pastProjectsCount: 150,
                averageDeliveryTime: 7
            },
            {
                organizationId: orgId,
                name: 'BudgetBytes LLC',
                email: 'quotes@budgetbytes.io',
                contactPerson: 'B. Sales',
                phone: '+1-555-0111',
                historicalRating: 3.5,
                certifications: ['ISO 9001'],
                pastProjectsCount: 45,
                averageDeliveryTime: 14
            },
            {
                organizationId: orgId,
                name: 'Enterprise Gear Co',
                email: 'contact@e-gear.com',
                contactPerson: 'C. Lead',
                phone: '+1-555-0122',
                historicalRating: 4.5,
                certifications: ['ISO 9001', 'ISO 27001'],
                pastProjectsCount: 120,
                averageDeliveryTime: 10
            },
            {
                organizationId: orgId,
                name: 'QuickShip Electronics',
                email: 'orders@quickship.com',
                contactPerson: 'D. Ops',
                phone: '+1-555-0133',
                historicalRating: 4.2,
                certifications: ['ISO 9001'],
                pastProjectsCount: 200,
                averageDeliveryTime: 5
            },
            {
                organizationId: orgId,
                name: 'Premium Logistics Ltd',
                email: 'b2b@premiumlogistics.com',
                contactPerson: 'E. Director',
                phone: '+1-555-0144',
                historicalRating: 4.6,
                certifications: ['ISO 9001', 'ISO 27001', 'SOC 2 Type II'],
                pastProjectsCount: 95,
                averageDeliveryTime: 8
            }
        ]);
        console.log(`✅ Created ${vendors.length} vendors`);

        // Create RFPs
        const rfps = await RFP.insertMany([
            {
                organizationId: orgId,
                title: 'Office Laptop Upgrade Q4 2025',
                description: 'Need 50 high-performance laptops for engineering team with 3-year warranty and on-site support.',
                budget: 75000,
                status: 'Published',
                createdAt: new Date('2025-11-15'),
                deadline: new Date('2025-12-15'),
                items: [
                    {
                        description: 'MacBook Pro 16" M3 Max',
                        specification: '36GB RAM, 1TB SSD, 16-core CPU',
                        quantity: 50
                    }
                ],
                mandatoryRequirements: [
                    'Net 30 Payment Terms',
                    '3 Year AppleCare+ Coverage',
                    'On-site Support',
                    'Express Delivery',
                    'Bulk discount minimum 40 units'
                ]
            },
            {
                organizationId: orgId,
                title: 'Software Development Tools License',
                description: 'Enterprise software licenses for development team (100 seats).',
                budget: 50000,
                status: 'Published',
                createdAt: new Date('2025-12-01'),
                deadline: new Date('2025-12-20'),
                items: [
                    {
                        description: 'Professional IDE License',
                        specification: 'Per-seat annual license with cloud integration',
                        quantity: 100
                    }
                ],
                mandatoryRequirements: [
                    'Annual subscription model',
                    '24/7 Support',
                    'Cloud backup included',
                    'Team collaboration features',
                    'Flexible scaling options'
                ]
            },
            {
                organizationId: orgId,
                title: 'Network Infrastructure Upgrade',
                description: 'Enterprise network switches, routers, and installation for new office expansion.',
                budget: 120000,
                status: 'Published',
                createdAt: new Date('2025-11-20'),
                deadline: new Date('2025-12-30'),
                items: [
                    {
                        description: '48-port Network Switch',
                        specification: '10Gb/s managed switches with redundancy',
                        quantity: 5
                    },
                    {
                        description: 'Enterprise Router',
                        specification: 'Multi-WAN, load balancing capability',
                        quantity: 2
                    }
                ],
                mandatoryRequirements: [
                    'Installation and configuration included',
                    '5-year warranty',
                    'Dedicated on-site support for 30 days',
                    'Network monitoring and management',
                    'Training for IT team'
                ]
            }
        ]);
        console.log(`✅ Created ${rfps.length} RFPs`);

        // Create Quotations for first RFP
        const quotations = await Quotation.insertMany([
            {
                rfpId: rfps[0]._id,
                vendorId: vendors[0]._id,
                rawContent: 'MacBook Pro 16" M3 Max configuration with AppleCare+ and on-site support. Early delivery available.',
                extractedData: {
                    totalPrice: 72500,
                    deliveryTimeDays: 7,
                    warrantyMonths: 36,
                    paymentTerms: 'Net 30',
                    technicalComplianceScore: 95,
                    notes: 'Excellent technical match'
                },
                status: 'Submitted',
                createdAt: new Date('2025-11-20')
            },
            {
                rfpId: rfps[0]._id,
                vendorId: vendors[1]._id,
                rawContent: 'Standard MacBook Pro package. Competitive pricing for bulk order. Basic support included.',
                extractedData: {
                    totalPrice: 68000,
                    deliveryTimeDays: 14,
                    warrantyMonths: 24,
                    paymentTerms: 'Net 45',
                    technicalComplianceScore: 85,
                    notes: 'Best price point'
                },
                status: 'Submitted',
                createdAt: new Date('2025-11-22')
            },
            {
                rfpId: rfps[0]._id,
                vendorId: vendors[2]._id,
                rawContent: 'Premium laptop configuration with enterprise support. Custom imaging and deployment available.',
                extractedData: {
                    totalPrice: 74000,
                    deliveryTimeDays: 10,
                    warrantyMonths: 36,
                    paymentTerms: 'Net 30',
                    technicalComplianceScore: 92,
                    notes: 'Premium configuration'
                },
                status: 'Submitted',
                createdAt: new Date('2025-11-21')
            },
            {
                rfpId: rfps[0]._id,
                vendorId: vendors[3]._id,
                rawContent: 'Fast delivery guarantee. Quick support for urgent issues. Bulk pricing applied.',
                extractedData: {
                    totalPrice: 71000,
                    deliveryTimeDays: 5,
                    warrantyMonths: 24,
                    paymentTerms: 'Net 15',
                    technicalComplianceScore: 88,
                    notes: 'Fastest delivery'
                },
                status: 'Submitted',
                createdAt: new Date('2025-11-23')
            }
        ]);
        console.log(`✅ Created ${quotations.length} quotations`);

        // Create default Evaluation Weights
        const weights = await EvaluationWeights.insertMany([
            {
                rfpId: rfps[0]._id,
                organizationId: orgId,
                technical: 45,
                price: 25,
                delivery: 15,
                vendor: 15,
                source: 'Manual',
                version: 1
            },
            {
                rfpId: rfps[1]._id,
                organizationId: orgId,
                technical: 50,
                price: 20,
                delivery: 15,
                vendor: 15,
                source: 'Manual',
                version: 1
            },
            {
                rfpId: rfps[2]._id,
                organizationId: orgId,
                technical: 40,
                price: 30,
                delivery: 20,
                vendor: 10,
                source: 'Manual',
                version: 1
            }
        ]);
        console.log(`✅ Created ${weights.length} evaluation weight sets`);

        // Create Evaluation Results for first RFP
        const results = await EvaluationResult.insertMany([
            {
                rfpId: rfps[0]._id,
                quotationId: quotations[0]._id,
                vendorId: vendors[0]._id,
                vendorName: 'TechSolutions Inc',
                scores: {
                    technical: 95,
                    price: 88,
                    delivery: 90,
                    vendor: 98
                },
                finalScore: 91.95,
                rank: 1,
                reasoning: 'Excellent technical match, strong vendor reputation, reasonable pricing, and good delivery timeline.',
                appliedWeights: weights[0].toObject(),
                createdAt: new Date('2025-11-25')
            },
            {
                rfpId: rfps[0]._id,
                quotationId: quotations[1]._id,
                vendorId: vendors[1]._id,
                vendorName: 'BudgetBytes LLC',
                scores: {
                    technical: 85,
                    price: 95,
                    delivery: 70,
                    vendor: 65
                },
                finalScore: 82.25,
                rank: 3,
                reasoning: 'Best price point but lower technical capabilities and vendor experience.',
                appliedWeights: weights[0].toObject(),
                createdAt: new Date('2025-11-25')
            },
            {
                rfpId: rfps[0]._id,
                quotationId: quotations[2]._id,
                vendorId: vendors[2]._id,
                vendorName: 'Enterprise Gear Co',
                scores: {
                    technical: 92,
                    price: 85,
                    delivery: 85,
                    vendor: 95
                },
                finalScore: 89.85,
                rank: 2,
                reasoning: 'Strong technical capabilities and vendor reputation with competitive pricing.',
                appliedWeights: weights[0].toObject(),
                createdAt: new Date('2025-11-25')
            },
            {
                rfpId: rfps[0]._id,
                quotationId: quotations[3]._id,
                vendorId: vendors[3]._id,
                vendorName: 'QuickShip Electronics',
                scores: {
                    technical: 88,
                    price: 90,
                    delivery: 98,
                    vendor: 80
                },
                finalScore: 88.5,
                rank: 4,
                reasoning: 'Fastest delivery with good pricing but moderate technical capabilities.',
                appliedWeights: weights[0].toObject(),
                createdAt: new Date('2025-11-25')
            }
        ]);
        console.log(`✅ Created ${results.length} evaluation results`);

        // Create Evaluation Feedback (divergences)
        const feedback = await EvaluationFeedback.insertMany([
            {
                rfpId: rfps[0]._id,
                evaluationRoundNumber: 1,
                aiRecommendedQuotationId: quotations[0]._id,
                aiRecommendedScore: results[0].finalScore,
                userSelectedQuotationId: quotations[0]._id,
                userSelectedScore: results[0].finalScore,
                divergenceScore: 0,
                userFeedback: 'TechSolutions is a trusted vendor with excellent support. We have ongoing contract with them.',
                weightAdjustmentTriggered: false,
                createdAt: new Date('2025-11-26')
            },
            {
                rfpId: rfps[0]._id,
                evaluationRoundNumber: 1,
                aiRecommendedQuotationId: quotations[0]._id,
                aiRecommendedScore: results[0].finalScore,
                userSelectedQuotationId: quotations[3]._id,
                userSelectedScore: results[3].finalScore,
                divergenceScore: Math.abs(results[0].finalScore - results[3].finalScore),
                userFeedback: 'Need faster delivery for urgent project. QuickShip can deliver in 5 days vs 7 days.',
                weightAdjustmentTriggered: false,
                createdAt: new Date('2025-11-27')
            },
            {
                rfpId: rfps[0]._id,
                evaluationRoundNumber: 1,
                aiRecommendedQuotationId: quotations[0]._id,
                aiRecommendedScore: results[0].finalScore,
                userSelectedQuotationId: quotations[1]._id,
                userSelectedScore: results[1].finalScore,
                divergenceScore: Math.abs(results[0].finalScore - results[1].finalScore),
                userFeedback: 'Cost is critical this quarter. We can work with BudgetBytes support level.',
                weightAdjustmentTriggered: false,
                createdAt: new Date('2025-11-28')
            },
            {
                rfpId: rfps[0]._id,
                evaluationRoundNumber: 1,
                aiRecommendedQuotationId: quotations[0]._id,
                aiRecommendedScore: results[0].finalScore,
                userSelectedQuotationId: quotations[3]._id,
                userSelectedScore: results[3].finalScore,
                divergenceScore: Math.abs(results[0].finalScore - results[3].finalScore),
                userFeedback: 'Prioritizing speed to market over premium support.',
                weightAdjustmentTriggered: false,
                createdAt: new Date('2025-11-29')
            },
            {
                rfpId: rfps[0]._id,
                evaluationRoundNumber: 1,
                aiRecommendedQuotationId: quotations[0]._id,
                aiRecommendedScore: results[0].finalScore,
                userSelectedQuotationId: quotations[1]._id,
                userSelectedScore: results[1].finalScore,
                divergenceScore: Math.abs(results[0].finalScore - results[1].finalScore),
                userFeedback: 'Budget constraints require lowest cost option.',
                weightAdjustmentTriggered: false,
                createdAt: new Date('2025-11-30')
            }
        ]);
        console.log(`✅ Created ${feedback.length} feedback entries`);

        // Create Prompt Tuning Log (showing how weights were auto-tuned)
        const tuningLog = await PromptTuningLog.insertMany([
            {
                organizationId: orgId,
                rfpId: rfps[0]._id,
                feedbackCount: 5,
                patterns: [
                    {
                        description: 'User selected cheaper options in 3 out of 5 evaluations (60% of divergences)',
                        confidence: 78,
                        evidenceCount: 3
                    },
                    {
                        description: 'User prioritized fast delivery when available (2 out of 4 speed-optimized options selected)',
                        confidence: 72,
                        evidenceCount: 2
                    }
                ],
                previousWeightsId: weights[0]._id,
                newWeightsId: weights[1]._id,
                reasoning: 'System detected strong cost sensitivity (78% confidence) and moderate speed priority (72% confidence) from 5 recent divergences. Adjusted price weight from 25% to 30% and delivery weight from 15% to 18%. Reduced vendor weight from 15% to 10% as user prioritizes cost and speed over vendor reputation.',
                confidenceScore: 75,
                adjustedAt: new Date('2025-11-30')
            },
            {
                organizationId: orgId,
                rfpId: rfps[0]._id,
                feedbackCount: 8,
                patterns: [
                    {
                        description: 'User continues to select budget options - 5 consecutive cost-focused decisions',
                        confidence: 85,
                        evidenceCount: 5
                    }
                ],
                previousWeightsId: weights[1]._id,
                newWeightsId: weights[2]._id,
                reasoning: 'Continued cost sensitivity pattern now at 85% confidence after 8 total divergences. Further adjusted price weight from 30% to 35%. User behavior is consistent - prioritizing cost with acceptable quality.',
                confidenceScore: 82,
                adjustedAt: new Date('2025-12-01')
            }
        ]);
        console.log(`✅ Created ${tuningLog.length} tuning log entries`);

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - Vendors: ${vendors.length}`);
        console.log(`   - RFPs: ${rfps.length}`);
        console.log(`   - Quotations: ${quotations.length}`);
        console.log(`   - Evaluation Weights: ${weights.length}`);
        console.log(`   - Evaluation Results: ${results.length}`);
        console.log(`   - Feedback Entries: ${feedback.length}`);
        console.log(`   - Tuning Log Entries: ${tuningLog.length}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
