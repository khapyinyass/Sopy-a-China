// src/lib/email/mailer.ts
import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  inquiryId?: string;
  template?: string;
  attachments?: Array<{
    filename: string;
    path: string;
  }>;
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'SOPY a CHINA <hello.sopyachina@gmail.com>',
      to: options.to,
      subject: options.subject,
      html: options.html,
      attachments: options.attachments,
    });

    // Log successful email
    await prisma.emailLog.create({
      data: {
        inquiryId: options.inquiryId,
        to: options.to,
        subject: options.subject,
        template: options.template || 'custom',
        status: 'sent',
      },
    });

    return true;
  } catch (error) {
    console.error('Email send error:', error);

    // Log failed email
    try {
      await prisma.emailLog.create({
        data: {
          inquiryId: options.inquiryId,
          to: options.to,
          subject: options.subject,
          template: options.template || 'custom',
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    } catch (logError) {
      console.error('Failed to log email error:', logError);
    }

    return false;
  }
}

export async function verifyEmailConnection(): Promise<boolean> {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return true;
  } catch {
    return false;
  }
}
