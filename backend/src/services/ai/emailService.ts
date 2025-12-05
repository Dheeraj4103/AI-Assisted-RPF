import nodemailer from 'nodemailer';
import { IRFP } from '../models/RFP';
import { IVendor } from '../models/Vendor';

/**
 * Email Service for RFP notifications
 * Supports sending RFPs to vendors and handling responses
 */

interface EmailConfig {
    host: string;
    port: number;
    secure: boolean;
    auth: {
        user: string;
        pass: string;
    };
}

class EmailService {
    private transporter: any;
    private isConfigured: boolean = false;

    constructor() {
        this.initializeTransporter();
    }

    /**
     * Initialize email transporter based on environment variables
     */
    private initializeTransporter() {
        const emailService = process.env.EMAIL_SERVICE || 'gmail';
        const emailUser = process.env.EMAIL_USER;
        const emailPassword = process.env.EMAIL_PASSWORD;

        if (!emailUser || !emailPassword) {
            console.warn(
                '⚠️  Email credentials not configured. Set EMAIL_USER and EMAIL_PASSWORD in .env'
            );
            return;
        }

        try {
            if (emailService === 'gmail') {
                // Gmail configuration
                this.transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                        user: emailUser,
                        pass: emailPassword
                    }
                });
            } else {
                // Custom SMTP server
                const smtpConfig: EmailConfig = {
                    host: process.env.SMTP_HOST || 'localhost',
                    port: parseInt(process.env.SMTP_PORT || '587'),
                    secure: process.env.SMTP_SECURE === 'true',
                    auth: {
                        user: emailUser,
                        pass: emailPassword
                    }
                };
                this.transporter = nodemailer.createTransport(smtpConfig);
            }

            this.isConfigured = true;
            console.log('✅ Email service configured');
        } catch (error) {
            console.error('❌ Failed to configure email service:', error);
        }
    }

    /**
     * Send RFP to vendors
     */
    async sendRFPToVendors(rfp: IRFP, vendors: IVendor[]): Promise<{ success: boolean; results: any[] }> {
        if (!this.isConfigured) {
            return {
                success: false,
                results: [{ error: 'Email service not configured' }]
            };
        }

        const results: any[] = [];

        for (const vendor of vendors) {
            try {
                const htmlContent = this.generateRFPEmailTemplate(rfp, vendor);

                const mailOptions = {
                    from: process.env.EMAIL_USER || 'noreply@rfp-system.com',
                    to: vendor.email,
                    subject: `New RFP: ${rfp.title}`,
                    html: htmlContent,
                    text: `New RFP: ${rfp.title}\n\n${rfp.description}\n\nBudget: $${rfp.budget}\nDeadline: ${rfp.deadline}`
                };

                const info = await this.transporter.sendMail(mailOptions);

                results.push({
                    vendorId: vendor._id,
                    vendorName: vendor.name,
                    email: vendor.email,
                    success: true,
                    messageId: info.messageId
                });

                console.log(`📧 RFP sent to ${vendor.name} (${vendor.email})`);
            } catch (error) {
                results.push({
                    vendorId: vendor._id,
                    vendorName: vendor.name,
                    email: vendor.email,
                    success: false,
                    error: error instanceof Error ? error.message : 'Unknown error'
                });

                console.error(`❌ Failed to send RFP to ${vendor.name}:`, error);
            }
        }

        const allSuccess = results.every((r) => r.success);
        return { success: allSuccess, results };
    }

    /**
     * Generate HTML email template for RFP
     */
    private generateRFPEmailTemplate(rfp: IRFP, vendor: IVendor): string {
        const itemsHtml = rfp.items
            .map(
                (item) => `
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 12px; text-align: left;">${item.description}</td>
                    <td style="padding: 12px; text-align: left;">${item.specification}</td>
                    <td style="padding: 12px; text-align: center;">${item.quantity}</td>
                </tr>
            `
            )
            .join('');

        const requirementsHtml = [
            ...rfp.mandatoryRequirements.map((req) => `<li>${req}</li>`),
            ...rfp.preferredRequirements.map((req) => `<li style="color: #888;">${req}</li>`)
        ].join('');

        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background-color: #1e293b; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
                        .content { background-color: #f8f9fa; padding: 20px; }
                        .footer { background-color: #e2e8f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 8px 8px; }
                        .section { margin-bottom: 20px; }
                        .section-title { font-weight: bold; color: #1e293b; margin-bottom: 10px; font-size: 16px; }
                        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                        th { background-color: #e2e8f0; padding: 12px; text-align: left; font-weight: bold; }
                        .cta-button { display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 10px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1 style="margin: 0; font-size: 28px;">Request for Proposal (RFP)</h1>
                            <p style="margin: 5px 0 0 0; opacity: 0.9;">${new Date().toLocaleDateString()}</p>
                        </div>

                        <div class="content">
                            <p>Dear ${vendor.contactPerson},</p>

                            <p>We are pleased to invite ${vendor.name} to submit a proposal for the following project:</p>

                            <div class="section">
                                <div class="section-title">Project Details</div>
                                <p><strong>Title:</strong> ${rfp.title}</p>
                                <p><strong>Budget:</strong> $${rfp.budget.toLocaleString()}</p>
                                <p><strong>Deadline:</strong> ${new Date(rfp.deadline).toLocaleDateString()}</p>
                            </div>

                            <div class="section">
                                <div class="section-title">Description</div>
                                <p>${rfp.description.replace(/\n/g, '<br>')}</p>
                            </div>

                            ${itemsHtml ? `
                                <div class="section">
                                    <div class="section-title">Line Items</div>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Description</th>
                                                <th>Specification</th>
                                                <th>Quantity</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${itemsHtml}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}

                            ${requirementsHtml ? `
                                <div class="section">
                                    <div class="section-title">Requirements</div>
                                    <ul>
                                        ${requirementsHtml}
                                    </ul>
                                </div>
                            ` : ''}

                            <div class="section">
                                <p>Please reply to this email with your proposal or questions.</p>
                                <a href="mailto:${process.env.EMAIL_USER}?subject=Proposal for ${rfp.title}" class="cta-button">Submit Proposal</a>
                            </div>

                            <p>Best regards,<br>RFP Management System</p>
                        </div>

                        <div class="footer">
                            <p>This is an automated message. Please do not reply to this email address for support.</p>
                            <p>&copy; 2025 RFP System. All rights reserved.</p>
                        </div>
                    </div>
                </body>
            </html>
        `;
    }

    /**
     * Verify email configuration
     */
    async verifyConnection(): Promise<boolean> {
        if (!this.isConfigured) {
            return false;
        }

        try {
            await this.transporter.verify();
            console.log('✅ Email service connection verified');
            return true;
        } catch (error) {
            console.error('❌ Email service verification failed:', error);
            return false;
        }
    }
}

export default new EmailService();
